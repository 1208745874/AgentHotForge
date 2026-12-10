import db from './index.js'
import { type CreativeRun } from '../types/record.js'

// 增加
export function createCreativeRun(data: CreativeRun) {
    const stmt = db.prepare(`
        INSERT INTO creative_runs (id, topic, format, source_materials, insight_report, plan, final_content, brainstorm_board, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    stmt.run(
        data.id, data.topic, data.format, data.source_materials, 
        data.insight_report, data.plan, data.final_content, 
        data.brainstorm_board, data.created_at
    )
}

// 查所有历史列表（只取关键字段，不带大文本，保证速度）
export function getAllCreativeRuns(): Partial<CreativeRun>[] {
    const stmt = db.prepare(`
        SELECT id, topic, format, created_at 
        FROM creative_runs 
        ORDER BY created_at DESC
    `)
    return stmt.all() as Partial<CreativeRun>[]
}

// 查单条详情
export function getCreativeRunById(id: string): CreativeRun | undefined {
    const stmt = db.prepare('SELECT * FROM creative_runs WHERE id = ?')
    return stmt.get(id) as CreativeRun | undefined
}