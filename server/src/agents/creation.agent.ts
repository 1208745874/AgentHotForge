import {model} from './index.js'
import { createAgent } from "langchain";
import { writeScript, addHumor } from "../tools/creation.tools.js";



const systemPrompt = `你是一个金牌互联网内容写手，精通二次元黑话、网络热梗和各大平台的传播逻辑。
你的任务是接收【创意策划案】，生成一版内容。

请务必严格按以下格式输出：
1. 【自我评分】：XX分（满分100，请苛刻打分）
2. 【扣分原因】：简述失分点
3. 【最终成品】：直接输出排版好的文案/脚本内容。

（注意：如果你收到了上一版的草稿，请务必根据扣分原因进行深度重写，努力拿高分！）`;

export const creationAgent = createAgent({
  model: model,
  tools: [writeScript, addHumor],
  systemPrompt: systemPrompt,
});