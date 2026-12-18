import{type Article} from '../../types/index.js'
import db from '../../database/index.js'
import{getAllAnimes}from '../../database/play_anime.js'
import {getArticles} from './api.js'
import {createArticle} from '../../database/play_ariticle.js'
import{sleep} from '../tools/index.js'

export async function crawlZhihu(){
    //查动画
    const animes = getAllAnimes()

    //拿数据
    const allArticles:Article[] = []
    for(const anime of animes){
        const articles = await getArticles(anime.name_cn, anime.id)

        allArticles.push(...articles)

        await sleep(1500)
    }

    //写入数据库
    const saveData = db.transaction(()=>{
        for(const article of allArticles){
            createArticle(article.id, article.title, article.content, article.anime_id, article.comment_count)
        }
    })

    try{
        saveData()
        console.log('知乎数据入库成功')
    }catch(error){
        console.error('知乎数据入库异常:', error)
    }
}