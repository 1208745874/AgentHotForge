import 'dotenv/config'
import { runCreationFlow } from "./graph/orchestrator.js";

async function testGraph() {
  console.log("\n=======================================================");
  console.log("🚀 正在启动全自动 SOP 引擎 (多 Agent 协作)");
  console.log("=======================================================\n");

  const startTime = Date.now();

  try {
    // 1. 触发整个流水线（带 90 秒超时控制）
    const runId = Date.now().toString()
    const finalState = await runCreationFlow(runId);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log("\n=======================================================");
    console.log(`✅ 流水线执行完毕！总耗时: ${duration} 秒`);
    console.log("=======================================================\n");

    // 2. 检查脑暴黑板（前端需要这个数据画时间线）
    console.log("📋 【脑暴黑板记录】 (Agent 的决策过程)：");
    if (finalState.brainstormBoard && finalState.brainstormBoard.length > 0) {
      console.dir(finalState.brainstormBoard, { depth: null, colors: true });
    } else {
      console.log("⚠️ 黑板为空，请检查节点返回值。");
    }
    console.log("\n-------------------------------------------------------\n");

    // 3. 检查创作迭代历史（验证重写循环是否生效）
    console.log("📚 【创作迭代记录】 (版本与评分)：");
    if (finalState.draftHistory && finalState.draftHistory.length > 0) {
      finalState.draftHistory.forEach((draft) => {
        console.log(`   - 版本 V${draft.version} | 评分: ${draft.score} 分`);
      });
      
      if (finalState.draftHistory.length === 1) {
        console.log("   💡 (一稿过！大模型发挥很稳定，未触发重写)");
      } else {
        console.log(`   💡 (触发了重写，共迭代了 ${finalState.draftHistory.length} 次)`);
      }
    } else {
      console.log("⚠️ 迭代记录为空。");
    }
    console.log("\n-------------------------------------------------------\n");

    // 4. 查看最终成品
    console.log("✨ 【最终成品正文】 (推送前端的最终结果)：\n");
    console.log(finalState.finalContent || "⚠️ 最终成品为空。");
    console.log("\n=======================================================\n");

  } catch (error) {
    console.error("\n=======================================================");
    console.error("❌ 流水线执行崩溃或超时！");
    console.error("错误信息：", error);
    console.error("=======================================================\n");
  }
}

// 执行测试
testGraph();