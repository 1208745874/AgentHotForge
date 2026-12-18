import type { AgentLog, BrainstormItem, SourceMaterial, ToolResult } from "../types/api";
import type { IterationVersion, LogEntry } from "../types/view";
import { safeJsonParse } from "./text";

export function sortLogs(logs: AgentLog[]): AgentLog[] {
  return [...logs].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
}

export function parseToolResult(content: string): ToolResult | null {
  const parsed = safeJsonParse<unknown>(content);
  if (parsed && typeof parsed === "object" && "success" in parsed) {
    const record = parsed as Record<string, unknown>;
    return {
      success: record.success === true,
      data: record.data,
      error: typeof record.error === "string" ? record.error : undefined,
    };
  }
  return null;
}

/**
 * 后端 tool 日志没有 tool_name，按“最近一条带 tool_name 的 ai 日志”FIFO 配对。
 */
export function buildLogEntries(logs: AgentLog[]): LogEntry[] {
  const entries: LogEntry[] = [];
  const pendingTools: string[] = [];

  for (const log of sortLogs(logs)) {
    if (log.role === "ai" && log.tool_name) {
      pendingTools.push(log.tool_name);
      entries.push({ log, toolName: log.tool_name, result: null, rawResult: "" });
      continue;
    }

    if (log.role === "tool") {
      const toolName = pendingTools.shift() ?? null;
      entries.push({
        log,
        toolName,
        result: parseToolResult(log.content),
        rawResult: log.content,
      });
      continue;
    }

    entries.push({ log, toolName: null, result: null, rawResult: "" });
  }

  return entries;
}

export function parseSourceMaterials(value: unknown): SourceMaterial[] {
  const parsed = typeof value === "string" ? safeJsonParse<unknown>(value) : value;
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({
      anime_name: String(item.anime_name ?? ""),
      anime_created_at: String(item.anime_created_at ?? ""),
      article_titles: Array.isArray(item.article_titles)
        ? item.article_titles.map((title) => String(title)).filter(Boolean)
        : [],
    }))
    .filter((item) => item.anime_name || item.article_titles.length > 0);
}

export function parseBrainstorm(value: unknown): BrainstormItem[] {
  const parsed = typeof value === "string" ? safeJsonParse<unknown>(value) : value;
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({
      agent: String(item.agent ?? "Agent"),
      thought: String(item.thought ?? ""),
      timestamp: String(item.timestamp ?? ""),
    }))
    .filter((item) => item.thought);
}

/**
 * 历史记录没有 draftHistory 列，只能从创作 Agent 的最终 AI 日志重建。
 * 日志格式：...【自我评分】88分...【扣分原因】...【最终成品】...
 */
export function extractIterations(logs: AgentLog[]): IterationVersion[] {
  const versions: IterationVersion[] = [];

  for (const log of sortLogs(logs)) {
    if (log.role !== "ai" || log.tool_name) continue;
    if (!log.content || !log.content.includes("【最终成品】")) continue;

    const scoreMatch = log.content.match(/【自我评分】[^0-9]{0,8}(\d{1,3})\s*分/);
    const contentMatch = log.content.match(/【最终成品】[：:]?\s*([\s\S]*)$/);
    const reasonMatch = log.content.match(/【扣分原因】[：:]?\s*([^\n]+)/);

    const content = (contentMatch?.[1] ?? "").trim();
    if (!content) continue;

    const previous = versions[versions.length - 1];
    if (previous && previous.content === content) continue;

    versions.push({
      version: versions.length + 1,
      score: scoreMatch ? Number(scoreMatch[1]) : 0,
      content,
      reason: reasonMatch?.[1]?.trim() ?? "",
      source: "logs",
    });
  }

  return versions;
}

/** Agent 名称 → 主题色。 */
export function agentTone(agentName: string): "cyan" | "magenta" | "blue" | "neutral" {
  if (agentName.includes("洞察")) return "cyan";
  if (agentName.includes("策划")) return "magenta";
  if (agentName.includes("创作")) return "blue";
  return "neutral";
}

export function formatToolResult(result: ToolResult | null): string {
  if (!result) return "";
  if (!result.success) return result.error ?? "工具执行失败";
  if (typeof result.data === "string") return result.data;
  try {
    return JSON.stringify(result.data, null, 2);
  } catch {
    return String(result.data);
  }
}
