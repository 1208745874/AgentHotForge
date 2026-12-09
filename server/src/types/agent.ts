import { Annotation } from "@langchain/langgraph";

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


//定义给StateGraph用的状态
export const AgentState = Annotation.Root({
  // 1. 洞察报告
  insightReport: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),

  // 2. 策划案
  plan: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),

  // 3. 创作迭代记录 (用 concat 追加)
  draftHistory: Annotation<DraftVersion[]>({
    reducer: (x, y) => x.concat(y), 
    default: () => [],
  }),

  // 4. 最终终稿
  finalContent: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),

  // 5. 脑暴黑板 (用 concat 追加)
  brainstormBoard: Annotation<BrainstormItem[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
});