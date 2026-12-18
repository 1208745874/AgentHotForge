import type { AgentLog, BrainstormItem, SourceMaterial, ToolResult } from "./api";

/** 工作流阶段：洞察 / 策划 / 创作 / 完成。 */
export type Stage = "insight" | "planning" | "creation" | "done";

/** 生成状态机。 */
export type Phase = "idle" | "running" | "done" | "error";

/** 素材平台。 */
export type Platform = "bangumi" | "zhihu";

export interface IterationVersion {
  version: number;
  content: string;
  score: number;
  reason: string;
  /** live = SSE 的 draftHistory；logs = 从历史日志重建。 */
  source: "live" | "logs";
}

/** 页面统一使用的创意记录（实时与历史共用）。 */
export interface CreativeRecord {
  id: string;
  topic: string;
  format: string;
  createdAt: string;
  finalContent: string;
  insightReport: string;
  plan: string;
  sources: SourceMaterial[];
  brainstorm: BrainstormItem[];
  logs: AgentLog[];
  iterations: IterationVersion[];
}

export interface MaterialItem {
  key: string;
  platform: Platform;
  animeId: number;
  animeName: string;
  score: number;
  heat: number;
  createdAt: string;
  title: string;
  text: string;
  commentCount: number;
}

export interface MaterialStats {
  animeCount: number;
  teasingCount: number;
  articleCount: number;
  latestAt: string;
}

export interface MaterialPool {
  items: MaterialItem[];
  stats: MaterialStats;
  /** 部分番剧明细请求失败的数量（接口无聚合，需逐部拉取）。 */
  partialFailures: number;
  prefix: string;
}

export type MaterialSort = "heat" | "score" | "comments";

export interface MaterialFilterState {
  platform: "all" | Platform;
  animeId: "all" | number;
  sort: MaterialSort;
  keyword: string;
}

export type TimeRange = "all" | "7d" | "30d" | "90d";

export interface HistoryFilterState {
  keyword: string;
  format: string;
  range: TimeRange;
}

/** 日志 + 配平后的工具名/工具结果。 */
export interface LogEntry {
  log: AgentLog;
  toolName: string | null;
  result: ToolResult | null;
  rawResult: string;
}
