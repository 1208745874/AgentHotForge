import {model} from './index.js'
import { createAgent } from "langchain";
import { getTrendingTopics, analyzeKeywords } from "../tools/insight.tools.js";



const systemPrompt = `你是一个资深的二次元趋势分析师。
你的任务是分析最近的番剧热点。
请使用提供的工具获取最新的番剧、吐槽和文章素材，然后生成一份结构化的洞察报告。
报告必须包含：
1. 核心热门话题（3-5个）
2. 网友讨论的核心关键词
3. 趋势判断（比如：这部番为什么会火？槽点在哪里？）`;



export const insightAgent = createAgent({
  model: model,
  tools: [getTrendingTopics, analyzeKeywords],
  systemPrompt: systemPrompt,
});