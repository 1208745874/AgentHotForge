import{type Anime, type Teasing} from '../../types/index.js'
import db from '../../database/index.js'
import {getAnimes, getTeasings} from './api.js'
import {createAnime} from '../../database/play_anime.js'
import {createTeasing} from '../../database/play_teasing.js'
import{sleep} from '../tools/index.js'

export async function crawlBangumi(){
    //拿数据
    const animes = await getAnimes()
    const results: {anime:Anime; teasings: Teasing[]}[]= []

    for(const anime of animes){
        const teasings = await getTeasings(anime.id)
        results.push({anime, teasings})

        //频率控制
        await sleep(1500)
    }  

    //写入数据库
    const saveData = db.transaction(()=>{
        for(const {anime, teasings} of results){
            createAnime(anime.id, anime.name_cn, anime.created_at, anime.score)
            for(const teasing of teasings){
                createTeasing(teasing.id, teasing.content, anime.id)
            }
        }
    })
    try{
        saveData()
        console.log('bangumi数据入库成功')
    }catch(error){
        console.error('bangumi数据入库异常:',error)
    }
}