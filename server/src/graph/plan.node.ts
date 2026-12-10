import { AgentState } from "../types/agent.js";

import { planAgent } from "../agents/plan.agent.js";

import { saveLogs, getLastMessage } from "./tools.js";

export async function planningNode(state: typeof AgentState.State) {
  const result = await planAgent.invoke({
    messages: [{ role: "user", content: `这是趋势洞察报告：\n\n${state.insightReport}` }]
  });
  const planResult = getLastMessage(result);

  // 落库日志
  saveLogs(state.runId, "策划 Agent", result);

  // 🌟 2. 用正则抠出需要的数据
  const topicMatch = planResult.match(/【选定话题】[：:]\s*([^\n]+)/);
  const formatMatch = planResult.match(/【内容形式】[：:]\s*([^\n]+)/);
  const sourceAnime = planResult.match(/【溯源番剧】[：:]\s*([^\n]+)/);
  const sourceTime = planResult.match(/【溯源时间】[：:]\s*([^\n]+)/);
  const sourceArticles = planResult.match(/【溯源文章】[：:]\s*([^\n]+)/);



  // 将溯源信息组装成 JSON 字符串
  const sources = [{
    anime_name: sourceAnime ? sourceAnime[1]!.trim() : "",
    anime_created_at: sourceTime ? sourceTime[1]!.trim() : "",
    article_titles: sourceArticles && sourceArticles[1]!.trim() !== "无" 
      ? sourceArticles[1]!.trim().split('|').map(t=>t.trim()) : []
  }];

  return {
    plan: planResult,
    topic: topicMatch ? topicMatch[1]!.trim() : "未知",
    format: formatMatch ? formatMatch[1]!.trim() : "未知",
    sourceMaterials: JSON.stringify(sources), // 完美塞入小推车
    brainstormBoard: [{ agent: "策划 Agent", thought: `选定话题《${topicMatch?.[1]}》`, timestamp: new Date().toISOString() }]
  };
}