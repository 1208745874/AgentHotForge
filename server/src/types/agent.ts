// types/agent.ts
import { Annotation } from "@langchain/langgraph";
import { type SourceMaterial } from "./record.js"; // 复用溯源结构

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

export const AgentState = Annotation.Root({
  // --- 基础元数据 ---
  runId: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  createdAt: Annotation<string>({
    reducer: (_, y) => y,
    default: () => new Date().toISOString(),
  }),

  // --- 溯源与策划核心字段 ---
  // 注意：这里用 JSON 字符串存储，方便直接落库；提取时手动 JSON.stringify
  sourceMaterials: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "[]", 
  }),
  topic: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  format: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),

  // --- Agent 产出字段 ---
  insightReport: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  plan: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  draftHistory: Annotation<DraftVersion[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  finalContent: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  brainstormBoard: Annotation<BrainstormItem[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
});