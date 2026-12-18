import { proxyHttp } from "../common/http.js"
import {type Anime, type Teasing} from '../../types/index.js'

//拿10个番剧
export async function getAnimes(): Promise<Anime[]> {
    try{
        const time = new Date().toISOString()

        const response = await proxyHttp.get(
            'https://next.bgm.tv/p1/trending/subjects',
            {
                params:{
                    type:2,
                    limit:10
                }
            }
        )

        return response.data.data.map((item:any)=>{
            const s = item.subject
            return{
                id: s.id,
                name_cn: s.nameCN,
                created_at: time,
                score: s.rating.score
            }
        })
    }catch(error){
        console.error('Bangumi番剧爬取失败:', error)
        return []
    }
}



//拿10条吐槽
export async function getTeasings(anime_id: number): Promise<Teasing[]> {
    try{
        const response = await proxyHttp.get(
            `https://next.bgm.tv/p1/subjects/${anime_id}/comments`
        )
        return response.data.data.slice(0,10).map((item:any)=>{
            return{
                id: item.id,
                content: item.comment,
                anime_id: anime_id
            }
        })
    }catch(error){
        console.log('Bangumi吐槽爬取失败:', error)
        return []
    }
}