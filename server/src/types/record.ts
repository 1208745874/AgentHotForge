// types/index.ts

// 溯源素材的结构
export interface SourceMaterial {
  anime_name: string;     // 番剧名称
  anime_created_at: string; // 番剧爬取时间
  article_titles: string[]; // 相关文章标题
}

// 创意记录的完整结构 (对应 creative_runs 表)
export interface CreativeRun {
  id: string;              // runId
  topic: string;           // 话题
  format: string;          // 内容形式（如：短视频脚本）
  source_materials: string; // 溯源素材 (JSON 字符串，解析后为 SourceMaterial 数组)
  insight_report: string;
  plan: string;
  final_content: string;
  brainstorm_board: string; // 脑暴黑板 (JSON 字符串)
  created_at: string;       // 记录生成时间
}

// Agent 通信日志结构 (对应 agent_logs 表)
export interface AgentLog {
  id?: number;             // 自增ID，插入时可空
  run_id: string;
  agent_name: string;      // 如：洞察 Agent
  role: string;            // 'ai' | 'tool' | 'user'
  content: string;         // 文本内容
  tool_name?: string;      // 调用的工具名
  created_at: string;
}