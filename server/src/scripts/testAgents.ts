import 'dotenv/config'
import { insightAgent } from "../agents/insight.agent.js";
import { planAgent } from "../agents/plan.agent.js"; // 注意修改为你的实际路径
import { creationAgent } from "../agents/creation.agent.js"; // 注意修改为你的实际路径

async function runAgentPipeline() {
  console.log("\n\n================================================================");
  console.log("🚀 开始测试多 Agent 流水线 (洞察 -> 策划 -> 创作)");
  console.log("================================================================\n");

  try {
    // ==========================================
    // 第一步：洞察 Agent
    // ==========================================
    console.log("\n🕵️‍♂️ [阶段 1/3] 正在唤醒【洞察 Agent】...");
    console.log("----------------------------------------------------------------");
    
    const insightResult = await insightAgent.invoke({
      messages: [{ 
        role: "user", 
        content: "帮我提取最近最热的 3 部番剧，并生成趋势洞察报告。" 
      }]
    });
    
    // 提取最后一条 AI 消息的内容
    const insightReport = insightResult.messages[insightResult.messages.length - 1]!.content;
    
    console.log("\n✅ 【洞察报告】生成完毕，内容如下：\n");
    console.log(insightReport);
    console.log("\n----------------------------------------------------------------\n\n");


    // ==========================================
    // 第二步：策划 Agent
    // ==========================================
    console.log("\n🎬 [阶段 2/3] 正在唤醒【策划 Agent】 (将洞察报告作为输入)...");
    console.log("----------------------------------------------------------------");
    
    // 稍微停顿一下，凸显步骤感（可选）
    await new Promise(resolve => setTimeout(resolve, 1000));

    const planResult = await planAgent.invoke({
      messages: [{ 
        role: "user", 
        content: `这是当前的趋势洞察报告，请据此制定创意策划案：\n\n${insightReport}` 
      }]
    });
    
    const planReport = planResult.messages[planResult.messages.length - 1]!.content;
    
    console.log("\n✅ 【创意策划案】生成完毕，内容如下：\n");
    console.log(planReport);
    console.log("\n----------------------------------------------------------------\n\n");


    // ==========================================
    // 第三步：创作 Agent
    // ==========================================
    console.log("\n✍️ [阶段 3/3] 正在唤醒【创作 Agent】 (将策划案作为输入)...");
    console.log("----------------------------------------------------------------");

    await new Promise(resolve => setTimeout(resolve, 1000));

    const creationResult = await creationAgent.invoke({
      messages: [{ 
        role: "user", 
        content: `这是最新的创意策划案，请完成最终的多轮迭代内容创作：\n\n${planReport}` 
      }]
    });
    
    const finalContent = creationResult.messages[creationResult.messages.length - 1]!.content;
    
    console.log("\n✅ 【最终成品】生成完毕，内容如下：\n");
    console.log(finalContent);
    console.log("\n----------------------------------------------------------------\n");


  } catch (error) {
    console.error("\n\n❌ 流水线执行失败！");
    console.error("错误详情:", error);
  } finally {
    console.log("\n\n================================================================");
    console.log("🏁 测试结束");
    console.log("================================================================\n\n");
  }
}

// 执行测试
runAgentPipeline();