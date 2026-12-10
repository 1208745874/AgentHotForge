import { AgentState } from "../types/agent.js";

import { creationAgent } from "../agents/creation.agent.js";

import { getLastMessage, saveLogs } from "./tools.js";

export async function creationNode(state: typeof AgentState.State) {
  console.log("-> [Graph] 开始执行创作节点...");
  
  // 1. 判断是初稿还是重写
  const history = state.draftHistory;
  const isRetry = history.length > 0;
  let userMessage = `这是最新的创意策划案，请完成内容创作：\n\n${state.plan}`;


  
  // 如果是重写，把上一次的评分和内容塞给大模型，让它针对性修改
  if (isRetry) {
    const lastVersion = history[history.length - 1];
    console.log(`   -> [重写] 上次得分 ${lastVersion!.score}，未达90分，触发重写...`);
    userMessage += `\n\n【注意】这是你上一次生成的版本（得分 ${lastVersion!.score}）：\n${lastVersion!.content}\n\n请根据扣分原因，重新生成一版更好的内容，争取突破 90 分。`;
  }

  const result = await creationAgent.invoke({
    messages: [{ role: "user", content: userMessage }]
  });

  const report = getLastMessage(result);

  saveLogs(state.runId, '创作 Agent', result)


  // 2. 解析大模型的评分 (尝试从文本中抓取 "XX分")
  const scoreMatch = report.match(/【自我评分】.*?(\d+)分/);
  const score = scoreMatch ? parseInt(scoreMatch[1]!, 10) : 70; // 如果没抓到，默认 70 分

  // 3. 提取最终成品内容 (这里简单粗暴一点，直接存整段)
  const contentMatch = report.match(/【最终成品】[：:]?\s*([\s\S]*)/);
  const finalContent = contentMatch ? contentMatch[1]!.trim() : report;

  console.log(`   -> [创作完成] 本轮自评得分：${score} 分`);




  // 4. 将本轮版本追加到历史，并更新最终成品
  return {
    draftHistory: [{
      version: history.length + 1,
      content: finalContent,
      score: score
    }],
    finalContent: finalContent, // 每次都覆盖为最新的一版
    brainstormBoard: [{
      agent: "创作 Agent",
      thought: `生成了第 ${history.length + 1} 版内容，自评分：${score} 分。`,
      timestamp: new Date().toISOString()
    }]
  };
}