import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "../types/agent.js";

import { insightNode } from "./insight.node.js";
import { planningNode } from "./plan.node.js";
import { creationNode } from "./creation.node.js";

import  {createCreativeRun} from '../database/play_creative_run.js'


//组装 Graph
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


//creation后往哪走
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



// 对外暴露的执行函数 (带 90 秒超时控制)___invoke版
// export async function runCreationFlow(runId: string): Promise<typeof AgentState.State> {
//   try {
//     // 注意：为了能在 node 里拿到 state.runId，我们需要把 runId 塞进初始状态
//     const result = await graphApp.invoke({ runId: runId });
//     const finalState = result as typeof AgentState.State;

//     // 🌟 最后，全流程跑完，将最终的 finalState 存入 creative_run
//     createCreativeRun({
//       id: runId,
//       topic: finalState.topic || "",
//       format: finalState.format || "",
//       source_materials: finalState.sourceMaterials || "[]",
//       insight_report: finalState.insightReport || "",
//       plan: finalState.plan || "",
//       final_content: finalState.finalContent || "",
//       brainstorm_board: JSON.stringify(finalState.brainstormBoard),
//       created_at: finalState.createdAt || new Date().toISOString()
//     });

//     console.log(`💾 业务数据落库成功 (ID: ${runId})`);
//     return finalState;
//   } catch (error) {
//     console.error("流水线执行失败:", error);
//     throw error;
//   }
// }


// ==========================================
// 对外暴露的流式执行函数 (封装流与落库)
// ==========================================
export async function* streamCreationFlow(runId: string) {
  // 使用 values 模式，每次吐出的都是最新的全量 State
  const stream = await graphApp.stream(
    { runId: runId },
    { streamMode: "values" }
  );

  let finalState: any = null;

  for await (const chunk of stream) {
    finalState = chunk; // 记录最新的全量状态
    yield chunk;        // 将状态通过流抛给 Router 层
  }

  // 🌟 流结束后，在这里统一完成业务落库
  if (finalState) {
    try {
      createCreativeRun({
        id: runId,
        topic: finalState.topic || "",
        format: finalState.format || "",
        source_materials: finalState.sourceMaterials || "[]",
        insight_report: finalState.insightReport || "",
        plan: finalState.plan || "",
        final_content: finalState.finalContent || "",
        brainstorm_board: JSON.stringify(finalState.brainstormBoard || []),
        created_at: new Date().toISOString()
      });
      console.log(`💾 [Orchestrator] 业务数据落库成功 (ID: ${runId})`);
    } catch (e) {
      console.error("❌ [Orchestrator] 业务数据落库失败:", e);
    }
  }
}









