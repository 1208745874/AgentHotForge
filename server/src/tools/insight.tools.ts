import { tool } from "langchain"
import * as z from "zod"
import {model} from './index.js'

import {type ToolResult } from "../types/tool.js";

import {getAllAnimes} from '../database/play_anime.js'
import {getTeasingsByAnimeId} from '../database/play_teasing.js'
import { getArticlesByAnimeId } from "../database/play_ariticle.js";


//提取话题
export const getTrendingTopics = tool(
  async ():Promise<ToolResult> => {
    try {
      //取最近的番剧作为话题库
      const animeList = getAllAnimes()

      //遍历组装每个番剧的素材
      const topics = animeList.map((anime) => {
        
        const teasings = getTeasingsByAnimeId(anime.id)
         
        const articles = getArticlesByAnimeId(anime.id)

        //组装字符串
        const contextMaterial = [
          teasings.length > 0 
            ? `【Bangumi吐槽】: ${teasings.map(t => t.content).join(" | ")}` 
            : "",
          articles.length > 0 
            ? `【知乎文章】: ${articles.map(a => a.content).join(" | ")}` 
            : "",
        ].filter(Boolean).join("\n"); //过滤掉空字符串并用换行拼接

        return {
          topic: anime.name_cn,
          anime_id: anime.id,
          context_material: contextMaterial || "暂无相关素材"
        };
      })
      
      return { 
        success: true, 
        data: topics 
      };
    } catch (e) {
      console.error("提取热门话题失败:", e);
      return { 
        success: false, 
        error: String(e) };
    }
  },

  {
    name: "get_trending_topics",
    description: "获取当前热门的番剧话题，包含番剧名称及网友的真实吐槽、知乎文章",
  }
);




//关键词聚类
export const analyzeKeywords = tool(
  async({texts}):Promise<ToolResult> => {
    try{
        const combinedText = texts.join('\n\n')

        const response = await model.invoke(
          `你是一个资深的二次元数据分析师。请阅读以下动漫相关的网友吐槽和文章内容，提取出 3 到 5 个最核心的关键词（比如：作画崩坏、经费燃烧、剧情魔改、傲娇等）。
          
          文本内容如下：
          ${combinedText}
          
          请直接输出关键词，用中文逗号分隔，不要输出其他多余的解释。`
        );
        
        return{
            success:true,
            data:response.content as string
        }
    }catch(error){
        console.log('关键词聚类失败:', error)
        return{
            success:false,
            error:String(error)
        }
    }
  },
  {
    name:"analyze_keywords",
    description:"对输入的文本素材进行深度分析，提取出网友讨论的核心关键词，用于后续创意策划。",
    schema: z.object({
      texts: z.array(z.string()).describe('需要分析的文本数组，比如包含吐槽、文章内容等')
    })
  }
)