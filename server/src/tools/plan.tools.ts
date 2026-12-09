import { tool } from "langchain"
import * as z from "zod"
import {model} from './index.js'

import {type ToolResult } from "../types/tool.js";


//生成三个不同切入角度
export const generateAngle = tool(
  async ({topic}):Promise<ToolResult> => {
    try {
        // 调用大模型，要求生成反差强烈、能引发讨论的角度
        const response = await model.invoke(
          `你是一个极具网感的二次元创意总监。针对话题《${topic}》，请生成 3 个截然不同的切入角度。
          要求：
          1. 角度必须具有反差感、争议性或搞笑属性，能吸引年轻网友点击。
          2. 每个角度用一句话描述。
          3. 请直接输出这 3 个角度，用数字 1, 2, 3 标号，不要输出多余的寒暄。`
        );


        return{
            success:true,
            data:response.content as string
        }
    } catch (error) {
      console.error("生成切入角度失败:", error);
      return { 
        success: false, 
        error: String(error) };
    }
  },

  {
    name: "generate_angle",
    description: "为一个话题生成三个不同的切入角度",
    schema:z.object({
      topic:z.string().describe('一个话题（通常是番剧名）')
    })
  }
);



//据角度推荐合适内容形式
export const matchFormat = tool(
  async({angle}):Promise<ToolResult> => {
    try{
        const response = await model.invoke(
          `你是一个熟悉各大内容平台（B站、抖音、小红书、知乎）的运营专家。
          现在有一个内容切入角度：“${angle}”
          请根据这个角度，推荐最合适的一种内容形式。
          可选形式：短视频脚本、表情包文案、段子、二创图文。
          请直接输出推荐的形式名称，并附带一句简短的理由（20字以内）。`
        );
        
        return{
            success:true,
            data:response.content as string
        }
    }catch(error){
        console.log('内容形式推荐失败:', error)
        return{
            success:false,
            error:String(error)
        }
    }
  },
  {
    name:"match_format",
    description:"根据角度推荐合适的内容形式，如短视频脚本、表情包文案、段子或二创图文等",
    schema: z.object({
      angle: z.string().describe('切入角度')
    })
  }
)