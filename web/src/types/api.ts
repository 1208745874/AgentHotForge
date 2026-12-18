/**
 * 与后端接口一一对应的原始数据结构。
 * 后端使用 snake_case，前端视图模型在 types/view.ts 中归一化。
 */

export interface Anime {
  id: number;
  name_cn: string;
  created_at: string;
  score: number;
}

export interface Teasing {
  id: number;
  content: string;
  anime_id: number;
}

export interface Article {
  /** article.id 可能超出 JS 安全整数范围，仅用于展示/透传，禁止用作列表 key。 */
  id: number | string;
  title: string;
  content: string;
  anime_id: number;
  comment_count: number;
}

export interface SourceMaterial {
  anime_name: string;
  anime_created_at: string;
  article_titles: string[];
}

export interface BrainstormItem {
  agent: string;
  thought: string;
  timestamp: string;
}

export interface DraftVersion {
  version: number;
  content: string;
  score: number;
}

/** SSE 中 running 事件携带的 LangGraph 全量 State。 */
export interface AgentState {
  runId?: string;
  createdAt?: string;
  sourceMaterials?: string;
  topic?: string;
  format?: string;
  insightReport?: string;
  plan?: string;
  draftHistory?: DraftVersion[];
  finalContent?: string;
  brainstormBoard?: BrainstormItem[];
}

export type SSEMessage =
  | { status: "running"; runId: string; state: AgentState }
  | { status: "done"; runId: string }
  | { status: "error"; message: string };

export type LogRole = "ai" | "tool" | "user";

export interface AgentLog {
  id: number;
  run_id: string;
  agent_name: string;
  role: LogRole | string;
  content: string;
  tool_name: string | null;
  created_at: string;
}

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface RunSummary {
  id: string;
  topic: string;
  format: string;
  created_at: string;
}

/** GET /api/history/:runId 的原始响应（部分字段在旧数据里可能是字符串）。 */
export interface RunDetail extends RunSummary {
  insight_report: string;
  plan: string;
  final_content: string;
  source_materials: unknown;
  brainstorm_board: unknown;
  logs?: AgentLog[];
}
