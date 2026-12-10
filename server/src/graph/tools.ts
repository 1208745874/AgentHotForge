import { createAgentLog } from "../database/play_agent_log.js";

//从Agent的返回记录中提取并落库agent_log
export function saveLogs(runId: string, agentName: string, result: any) {
  if (!result.messages) return;
  for (const msg of result.messages) {
    if (msg.getType() === "ai") {
      const aiMsg = msg as any;
      createAgentLog({
        run_id: runId, agent_name: agentName, role: "ai",
        content: aiMsg.content as string || "",
        tool_name: aiMsg.tool_calls?.[0]?.name || null,
        created_at: new Date().toISOString()
      });
    } else if (msg.getType() === "tool") {
      createAgentLog({
        run_id: runId, agent_name: agentName, role: "tool",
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
