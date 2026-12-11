import { createAgentLog } from "../database/play_agent_log.js";

//从Agent的返回记录中提取并落库agent_log
export function saveLogs(runId: string, agentName: string, result: any) {
  if (!result.messages) return;
  for (const msg of result.messages) {
    if (msg.getType() === "ai") {
      const aiMsg = msg as any;
      
      // 🌟 如果 AI 决定调用工具
      if (aiMsg.tool_calls && aiMsg.tool_calls.length > 0) {
        // 遍历所有的工具调用（可能有多个）
        for (const toolCall of aiMsg.tool_calls) {
          createAgentLog({
            run_id: runId,
            agent_name: agentName,
            role: "ai",
            content: aiMsg.content as string || `决定调用工具 ${toolCall.name}`, // 如果没文本，给个默认话术
            tool_name: toolCall.name,
            created_at: new Date().toISOString()
          });
        }
      } else {
        // 🌟 如果 AI 只是普通说话（比如输出洞察报告、打分）
        createAgentLog({
          run_id: runId,
          agent_name: agentName,
          role: "ai",
          content: aiMsg.content as string,
          created_at: new Date().toISOString()
        });
      }
    } else if (msg.getType() === "tool") {
      // 工具返回结果（保持不变）
      createAgentLog({
        run_id: runId,
        agent_name: agentName,
        role: "tool",
        content: msg.content as string,
        created_at: new Date().toISOString()
      });
    }
  }
}
//辅助提取AI最后一条信息，别报错
export function getLastMessage(result: any): string {
  const messages = result.messages;
  if (!messages || messages.length === 0) return "";
  // 过滤出 AI 的消息，取最后一条的 content
  const aiMessages = messages.filter((m: any) => m.getType() === "ai");
  return aiMessages.length > 0 ? aiMessages[aiMessages.length - 1].content as string : "";
}
