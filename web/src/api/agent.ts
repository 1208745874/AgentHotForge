import { apiUrl } from "./config";
import { ApiError, requestJson } from "./http";
import type { ApiEnvelope, RunDetail, RunSummary, SSEMessage } from "../types/api";

export interface GenerationOptions {
  onEvent: (message: SSEMessage) => void;
  signal?: AbortSignal;
  /** 后端 90s 超时，前端留出网络余量。 */
  timeoutMs?: number;
}

function parseSsePayload(payload: string): SSEMessage | null {
  try {
    const parsed: unknown = JSON.parse(payload);
    if (parsed && typeof parsed === "object" && typeof (parsed as { status?: unknown }).status === "string") {
      return parsed as SSEMessage;
    }
  } catch {
    // 后端 error 事件直接字符串拼接错误信息，可能产生非法 JSON，下面兜底。
  }

  const statusMatch = payload.match(/"status"\s*:\s*"(running|done|error)"/);
  if (!statusMatch) return null;

  if (statusMatch[1] === "error") {
    const messageMatch = payload.match(/"message"\s*:\s*"([\s\S]*?)"\s*}/);
    return { status: "error", message: (messageMatch?.[1] ?? "生成失败").replace(/\\"/g, '"') };
  }

  return null;
}

function extractData(rawEvent: string): string {
  return rawEvent
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).replace(/^ /, ""))
    .join("\n")
    .trim();
}

/**
 * 触发 POST /api/generate 并消费 SSE。
 * 关键点：跨 chunk 缓冲、CRLF 兼容、error 非法 JSON 兜底、超时/提前断流识别。
 */
export async function startGeneration(options: GenerationOptions): Promise<void> {
  const timeoutMs = options.timeoutMs ?? 120000;
  const controller = new AbortController();
  const forwardAbort = () => controller.abort();
  options.signal?.addEventListener("abort", forwardAbort, { once: true });

  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let sawTerminal = false;

  try {
    const response = await fetch(apiUrl("/api/generate"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(`生成接口异常（HTTP ${response.status}）`, response.status);
    }
    if (!response.body) {
      throw new ApiError("后端没有返回流式响应", response.status);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    const handleEvent = (rawEvent: string) => {
      const payload = extractData(rawEvent);
      if (!payload) return;
      const message = parseSsePayload(payload);
      if (!message) return;
      if (message.status === "done" || message.status === "error") sawTerminal = true;
      options.onEvent(message);
    };

    const drain = () => {
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        if (rawEvent.trim()) handleEvent(rawEvent);
        boundary = buffer.indexOf("\n\n");
      }
    };

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      // 浏览器/代理可能把换行改写成 CRLF，也可能在一个 chunk 里留下半个 \r\n。
      buffer = buffer.replace(/\r\n?/g, "\n");
      drain();
    }

    buffer += decoder.decode();
    buffer = buffer.replace(/\r\n?/g, "\n");
    if (buffer.trim()) {
      handleEvent(buffer);
      buffer = "";
    }

    if (!sawTerminal) {
      throw new ApiError("生成连接提前结束，后端可能已超时（上限 90 秒），请稍后重试", 0);
    }
  } catch (error) {
    if (options.signal?.aborted) {
      throw new DOMException("已取消", "AbortError");
    }
    if (timedOut) {
      throw new ApiError("生成超时（超过 120 秒），请稍后重试", 0);
    }
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("生成连接已中断，请稍后重试", 0);
    }
    throw new ApiError(error instanceof Error ? error.message : "生成请求失败", 0);
  } finally {
    window.clearTimeout(timer);
    options.signal?.removeEventListener("abort", forwardAbort);
  }
}

export async function fetchRunList(): Promise<RunSummary[]> {
  const response = await requestJson<ApiEnvelope<RunSummary[]>>(apiUrl("/api/history"));
  return Array.isArray(response.data) ? response.data : [];
}

export async function fetchRunDetail(runId: string): Promise<RunDetail> {
  const response = await requestJson<ApiEnvelope<RunDetail>>(
    apiUrl(`/api/history/${encodeURIComponent(runId)}`),
    {},
    20000,
  );
  const data = response.data;
  return {
    ...data,
    logs: Array.isArray(data.logs) ? data.logs : [],
  };
}
