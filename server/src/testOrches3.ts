import 'dotenv/config'
import { runCreationFlow } from "./graph/orchestrator.js";
import { getLogsByRunId } from "./database/play_agent_log.js";

async function testGraph() {
  console.log("\n=======================================================");
  console.log("🚀 正在启动全自动 SOP 引擎 (验证数据落库流转)");
  console.log("=======================================================\n");

  const runId = Date.now().toString();
  const startTime = Date.now();

  try {
    // 触发流水线
    const finalState = await runCreationFlow(runId);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log("\n=======================================================");
    console.log(`✅ 流水线执行完毕！总耗时: ${duration} 秒`);
    console.log("=======================================================\n");

    // 1. 检查策划 Node 提取的数据
    console.log("🎯 【元数据与溯源提取情况】：");
    console.log(`   - 选定话题: ${finalState.topic || "❌ 提取失败"}`);
    console.log(`   - 内容形式: ${finalState.format || "❌ 提取失败"}`);
    console.log(`   - 溯源素材: ${finalState.sourceMaterials}`);
    console.log("\n-------------------------------------------------------\n");

    // 2. 检查最终产出
    console.log("✨ 【最终成品正文】 (前 200 字)：\n");
    console.log(finalState.finalContent ? finalState.finalContent.substring(0, 200) + "..." : "❌ 无内容");
    console.log("\n-------------------------------------------------------\n");

    // 3. 检查 Agent 日志
    const logs = getLogsByRunId(runId);
    console.log(`📝 【Agent 日志条数】: 共 ${logs.length} 条`);
    if (logs.length > 0) {
      console.log("   (详情请去 SQLite 的 agent_logs 表查看)");
    } else {
      console.log("   ⚠️ 警告：没有生成日志，请检查 saveLogs 函数是否生效！");
    }
    console.log("\n=======================================================\n");

  } catch (error) {
    console.error("\n❌ 流水线执行失败！");
    console.error(error);
  }
}

testGraph();