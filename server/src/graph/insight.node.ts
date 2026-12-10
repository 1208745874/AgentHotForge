import { AgentState } from "../types/agent.js";

import { insightAgent } from "../agents/insight.agent.js";

import { saveLogs, getLastMessage } from "./tools.js";

export async function insightNode(state: typeof AgentState.State) {
  const result = await insightAgent.invoke({
    messages: [{ role: "user", content: "请提取最热的番剧并生成洞察报告。" }]
  });
  const report = getLastMessage(result);

  // 落库日志
  saveLogs(state.runId, "洞察 Agent", result);

  return {
    insightReport: report,
    brainstormBoard: [{ agent: "洞察 Agent", thought: "生成洞察报告", timestamp: new Date().toISOString() }]
  };
}