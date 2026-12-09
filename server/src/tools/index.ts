import { ChatOpenAI } from "@langchain/openai";


export const model = new ChatOpenAI({
  model: "deepseek-chat", // DeepSeek 的模型名称
  apiKey: process.env.DEEPSEEK_API_KEY,
  configuration: {
    baseURL: "https://api.deepseek.com", // 指向 DeepSeek 的接口
  },
  temperature: 0.2, //工具用,温度低
});