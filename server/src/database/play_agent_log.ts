import db from './index.js'
import { type AgentLog } from '../types/record.js'

// 插入日志
export function createAgentLog(data: Omit<AgentLog, 'id'>) {
    const stmt = db.prepare(`
        INSERT INTO agent_logs (run_id, agent_name, role, content, tool_name, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
        data.run_id, data.agent_name, data.role, 
        data.content, data.tool_name || null, data.created_at
    )
}

// 获取某次 runId 的完整日志（按时间排序）
export function getLogsByRunId(runId: string): AgentLog[] {
    const stmt = db.prepare(`
        SELECT * FROM agent_logs 
        WHERE run_id = ? 
        ORDER BY id ASC
    `)
    return stmt.all(runId) as AgentLog[]
}