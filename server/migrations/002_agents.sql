-- 1. 创意记录主表
CREATE TABLE IF NOT EXISTS creative_runs (
    id TEXT NOT NULL PRIMARY KEY,
    topic TEXT,
    format TEXT,
    source_materials TEXT,    -- JSON 字符串
    insight_report TEXT,
    plan TEXT,
    final_content TEXT,
    brainstorm_board TEXT,    -- JSON 字符串
    created_at TEXT NOT NULL
);

-- 2. Agent 对话/工具调用日志表 (用于按需回放)
CREATE TABLE IF NOT EXISTS agent_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id TEXT NOT NULL,
    agent_name TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT,
    tool_name TEXT,
    created_at TEXT NOT NULL
);