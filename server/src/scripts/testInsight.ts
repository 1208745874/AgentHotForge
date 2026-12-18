import 'dotenv/config'
import { insightAgent } from "../agents/insight.agent.js";

async function runTest() {
  console.log("🚀 启动洞察 Agent 测试...\n");

  const result = await insightAgent.invoke({
    messages: [
      { role: "user", content: "帮我提取最近最热的 3 部番剧，并生成趋势洞察报告。" }
    ]
  });

  console.log("\n--- 完整执行记录 ---");
  result.messages.forEach((msg, index) => {
    console.log(`\n【第 ${index + 1} 步】 [角色: ${msg.getType()}]`);
    
    // 如果模型决定调用工具
    if ((msg as any).tool_calls && (msg as any).tool_calls.length > 0) {
      console.log(`🤖 模型决定调用工具: ${(msg as any).tool_calls[0].name}`);
      console.log(`📦 传参:`, (msg as any).tool_calls[0].args);
    } else {
      // 普通文本输出（或者工具返回的结果）
      console.log(msg.content);
    }
  });
}



runTest().catch(console.error);