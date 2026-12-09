import { tool } from "langchain"
import * as z from "zod"
import{model} from './index.js'

import {type ToolResult } from "../types/tool.js";


//生成脚本或文案
export const writeScript = tool(
  async ({angle, format}):Promise<ToolResult> => {
    try {
        const response = await model.invoke(
          `你是一个百万粉的二次元金牌写手。
          请根据以下要求写一篇内容初稿：
          - 切入角度：${angle}
          - 内容形式：${format}
          
          要求：
          1. 如果形式是短视频脚本，请包含【画面】和【台词】。
          2. 如果形式是图文/段子，请直接写出文案。
          3. 风格要符合 B站/贴吧 等二次元社区的调性，不要像官方新闻稿。
          4. 字数控制在 300 字左右。`
        );

        return{
            success:true,
            data:response.content as string
        }
    } catch (error) {
      console.error("生成脚本或文案失败:", error);
      return { 
        success: false, 
        error: String(error) };
    }
  },

  {
    name: "write_script",
    description: "根据角度和格式生成脚本或文案",
    schema:z.object({
      angle:z.string().describe('切入点角度'),
      format:z.string().describe('内容形式（如短视频脚本、文章等）')
    })
  }
);



//幽默化一点
export const addHumor = tool(
  async({text}):Promise<ToolResult> => {
    try{
       const response = await model.invoke(
          `你是一个互联网造梗大师。
          请在保持原意和逻辑不变的前提下，对下面这段文本进行“幽默化”润色。
          要求：
          1. 巧妙植入当前的网络热梗（如：纯爱战神、乐子人、破防了、建议查查等），但不要生硬。
          2. 让语气更接地气、更搞笑，适合发在社交媒体上。
          3. 直接输出润色后的文本，不要解释你加了什么梗。
          
          原文如下：
          ${text}`
        );

        return{
            success:true,
            data:response.content
        }
    }catch(error){
        console.log('幽默化失败:', error)
        return{
            success:false,
            error:String(error)
        }
    }
  },
  {
    name:"add_humor",
    description:"在内容中植入网络热梗和幽默元素",
    schema: z.object({
      text:z.string().describe('需要优化的内容文本')
    })
  }
)