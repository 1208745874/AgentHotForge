import { zhihuHttp } from "../common/http.js";
import {initBrowser} from '../common/playwright.js'
import {type Page} from 'playwright'
import {type Article} from '../../types/index.js'


//找3篇文章
export async function getArticles(name_cn:string, anime_id: number): Promise<Article[]>{
    const {context, page} = await initBrowser()

    try{  
        const response = await zhihuHttp.get(
            'https://developer.zhihu.com/api/v1/content/zhihu_search',
            {
                params:{
                    Query: name_cn,
                    Count: 3,
                    SortBy: 'CommentCount'
                }
            }
        )

        const zhihuItems = response.data.Data.Items

        const returnArticles:Article[] = []

        for(const item of zhihuItems){
            let content = ''

            content = await getArticleContent(page, item.Url)

            returnArticles.push({
                id: item.ContentID,
                title: item.Title,
                content: content,
                anime_id: anime_id,
                comment_count: item.CommentCount
            })
        }

        return returnArticles
        

    }catch(error){
        console.error('知乎文章爬取失败:', error)
        return []
    }finally{
        await context.close()
    }
}


//根据url提取文章具体内容
async function getArticleContent(page: Page, url: string):Promise<string>{
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // 使用更稳健的选择器
    const body = page.locator('[class*="RichText"], .RichContent-inner').first();
    await body.waitFor({ state: 'visible', timeout: 15000 });

    await page.waitForTimeout(1000);

    const text = await body.innerText();
    return text.trim().replace(/\n{3,}/g, '\n\n');
}