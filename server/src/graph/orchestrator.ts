import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "../types/agent.js";

import { insightAgent } from "../agents/insight.agent.js";
import { planAgent } from "../agents/plan.agent.js";
import { creationAgent } from "../agents/creation.agent.js";

// 【节点 1】洞察
async function insightNode(state: typeof AgentState.State) {
  console.log("-> [Graph] 开始执行洞察节点...");
  const result = await insightAgent.invoke({
    messages: [{ role: "user", content: "请提取最热的番剧并生成洞察报告。" }]
  });
  
  const report = getLastMessage(result);

  // 返回更新后的 State 字段
  return {
    insightReport: report,
    brainstormBoard: [{
      agent: "洞察 Agent",
      thought: "已完成多平台热点分析，锁定核心话题。",
      timestamp: new Date().toISOString()
    }]
  };
}

// 【节点 2】策划
async function planningNode(state: typeof AgentState.State) {
  console.log("-> [Graph] 开始执行策划节点...");
  // 从 State 中拿到上一步的洞察报告
  const result = await planAgent.invoke({
    messages: [{ role: "user", content: `这是当前的趋势洞察报告，请据此制定创意策划案：\n\n${state.insightReport}` }]
  });

  const planResult = getLastMessage(result);

  return {
    plan: planResult,
    brainstormBoard: [{
      agent: "策划 Agent",
      thought: "已基于洞察报告，选定切入角度并敲定内容形式。",
      timestamp: new Date().toISOString()
    }]
  };
}

// 【节点 3】创作
async function creationNode(state: typeof AgentState.State) {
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

function shouldContinueCreation(state: typeof AgentState.State): "creation" | typeof END {
  const history = state.draftHistory;

  if (history.length === 0) return "creation";

  const latest = history[history.length - 1];

  // 条件1：达到 90 分，完美收工
  if (latest!.score >= 90) {
    console.log("   -> [路由] 评分达标，结束循环。");
    return END;
  }

  // 条件2：防止死循环。如果已经重试了 3 次（总共写了 4 版），强行结束，避免超时
  if (history.length >= 3) {
    console.log("   -> [路由] 已达到最大重试次数，强行结束。");
    return END;
  }

  // 否则回去重写
  return "creation";
}


// ==========================================
// 2. 组装 Graph
// ==========================================
const workflow = new StateGraph(AgentState)
  .addNode("insight", insightNode)
  .addNode("planning", planningNode)
  .addNode("creation", creationNode)

  .addEdge(START, "insight")
  .addEdge("insight", "planning")
  .addEdge("planning", "creation")

  .addConditionalEdges("creation", shouldContinueCreation)



// 编译图
export const graphApp = workflow.compile();







// ==========================================
// 对外暴露的执行函数 (带 90 秒超时控制)
// ==========================================
export async function runCreationFlow(): Promise<typeof AgentState.State> {
  const timeoutMs = 90 * 1000; // 90秒

  // 创建一个超时的 Promise
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("创意生成超时 (90秒)")), timeoutMs);
  });


  try {
    // 使用 Promise.race 竞速
    const result = await Promise.race([
      graphApp.invoke({}), // 传入空对象，因为初始数据是工具自己去库里查的
      timeoutPromise
    ]);

    return result as typeof AgentState.State;
  } catch (error) {
    console.error("流水线执行失败:", error);
    throw error; // 抛给接口层处理
  }
}



//辅助提取最后一条ai信息，别报错
function getLastMessage(result: any): string {
  const messages = result.messages;
  if (!messages || messages.length === 0) return "";
  // 过滤出 AI 的消息，取最后一条的 content
  const aiMessages = messages.filter((m: any) => m.getType() === "ai");
  return aiMessages.length > 0 ? aiMessages[aiMessages.length - 1].content as string : "";
}