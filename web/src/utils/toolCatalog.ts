export type ToolTone = "cyan" | "magenta" | "blue";

export interface ToolParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ToolMeta {
  name: string;
  label: string;
  owner: string;
  description: string;
  params: ToolParam[];
  tone: ToolTone;
}

/**
 * 与 server/src/tools/*.ts 中的 6 个工具保持一致。
 * 参数说明用于展示工具调用标准化（name / description / parameters）。
 */
export const TOOL_CATALOG: Record<string, ToolMeta> = {
  get_trending_topics: {
    name: "get_trending_topics",
    label: "获取热点话题",
    owner: "洞察 Agent",
    description: "获取热门的番剧话题，包含番剧名称、爬取时间、吐槽、知乎文章标题及全文内容",
    params: [],
    tone: "cyan",
  },
  analyze_keywords: {
    name: "analyze_keywords",
    label: "关键词聚类",
    owner: "洞察 Agent",
    description: "对输入的文本素材进行深度分析，提取网友讨论的核心关键词",
    params: [
      {
        name: "texts",
        type: "string[]",
        required: true,
        description: "需要分析的文本数组，例如吐槽、文章内容",
      },
    ],
    tone: "cyan",
  },
  generate_angle: {
    name: "generate_angle",
    label: "生成切入角度",
    owner: "策划 Agent",
    description: "为一个话题生成三个不同的切入角度",
    params: [
      {
        name: "topic",
        type: "string",
        required: true,
        description: "一个话题（通常是番剧名）",
      },
    ],
    tone: "magenta",
  },
  match_format: {
    name: "match_format",
    label: "匹配内容形式",
    owner: "策划 Agent",
    description: "根据角度推荐合适的内容形式，如短视频脚本、表情包文案、段子或二创图文",
    params: [
      {
        name: "angle",
        type: "string",
        required: true,
        description: "切入角度",
      },
    ],
    tone: "magenta",
  },
  write_script: {
    name: "write_script",
    label: "生成脚本初稿",
    owner: "创作 Agent",
    description: "根据角度和格式生成脚本或文案",
    params: [
      {
        name: "angle",
        type: "string",
        required: true,
        description: "切入点角度",
      },
      {
        name: "format",
        type: "string",
        required: true,
        description: "内容形式，如短视频脚本、文章等",
      },
    ],
    tone: "blue",
  },
  add_humor: {
    name: "add_humor",
    label: "幽默化润色",
    owner: "创作 Agent",
    description: "在内容中植入网络热梗和幽默元素",
    params: [
      {
        name: "text",
        type: "string",
        required: true,
        description: "需要优化的内容文本",
      },
    ],
    tone: "blue",
  },
};

export function getToolMeta(name: string | null | undefined): ToolMeta | null {
  if (!name) return null;
  return TOOL_CATALOG[name] ?? null;
}
