export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function extractServerError(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  if (typeof record.error === "string" && record.error.trim()) return record.error;
  if (typeof record.message === "string" && record.message.trim()) return record.message;
  return null;
}

/**
 * 统一 JSON 请求：把“后端没启动/返回 HTML 404/超时/业务失败”都转成可读的 ApiError。
 */
export async function requestJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15000,
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const text = await response.text();

    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      throw new ApiError(
        response.ok
          ? "接口返回的不是 JSON，请检查后端路由是否正确"
          : `接口返回异常（HTTP ${response.status}），请确认后端已启动`,
        response.status,
      );
    }

    if (!response.ok) {
      throw new ApiError(
        extractServerError(payload) ?? `请求失败（HTTP ${response.status}）`,
        response.status,
      );
    }

    if (payload && typeof payload === "object") {
      const envelope = payload as { success?: unknown };
      if (envelope.success === false) {
        throw new ApiError(extractServerError(payload) ?? "接口返回失败", response.status);
      }
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("请求超时，请确认后端是否已启动", 0);
    }
    throw new ApiError(error instanceof Error ? error.message : "网络请求失败", 0);
  } finally {
    window.clearTimeout(timer);
  }
}
