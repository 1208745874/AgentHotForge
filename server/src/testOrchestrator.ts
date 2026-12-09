import 'dotenv/config'
import { runCreationFlow } from "./graph/orchestrator.js";


async function test() {
  console.log("🚀 启动全自动流水线...\n");
  const startTime = Date.now();

  try {
    const finalState = await runCreationFlow();
    
    const endTime = Date.now();
    console.log(`\n✅ 流水线执行完毕！耗时: ${(endTime - startTime) / 1000} 秒\n`);
    
    console.log("================= 脑暴黑板记录 =================");
    console.dir(finalState.brainstormBoard, { depth: null });

    console.log("\n================= 最终产出成品 =================");
    console.log(finalState.finalContent);
    
  } catch (error) {
    console.error("❌ 任务失败:", error);
  } finally {
    console.log("\n\n================================================================");
    console.log("🏁 测试结束");
    console.log("================================================================\n\n");
  }
}

test();