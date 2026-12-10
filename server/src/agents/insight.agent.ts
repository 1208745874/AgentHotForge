import {model} from './index.js'
import { createAgent } from "langchain";
import { getTrendingTopics, analyzeKeywords } from "../tools/insight.tools.js";



const systemPrompt = `你是一个资深的二次元趋势分析师。
你的任务是分析最近的番剧热点。
请使用提供的工具获取最新的番剧、吐槽和文章素材，然后生成一份结构化的洞察报告。
报告必须包含：
1. 核心热门话题（3-5个）：每个话题下必须明确列出【番剧名称】、【番剧爬取时间】、【相关文章标题】。
2. 网友讨论的核心关键词。
3. 趋势判断。
（你梳理的信息越详细，后续策划总监做溯源决策时越准确）`;


export const insightAgent = createAgent({
  model: model,
  tools: [getTrendingTopics, analyzeKeywords],
  systemPrompt: systemPrompt,
});