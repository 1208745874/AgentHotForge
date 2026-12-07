import{type Video, type Comment} from '../../types/index.js'
import db from '../../database/index.js'
import{getAllAnimes}from '../../database/play_anime.js'
import {getVideos, getComments} from './api.js'
import {createVideo} from '../../database/play_video.js'
import {createComment} from '../../database/play_comment.js'
import{sleep} from '../tools/index.js'

export async function crawlBilibili(){
    //查数据
    const animes = getAllAnimes()

    //拿数据
    const allVideos:Video[] = []
    const allComments:Comment[] = []

    for(const anime of animes){
        const videos = await getVideos(anime.name_cn, anime.id)

        allVideos.push(...videos)

        for(const video of videos){
            const comments = await getComments(video.aid)
            allComments.push(...comments)

            await sleep(1500)
        }

        await sleep(1500)
    }

    //写入数据库
    const saveData = db.transaction(()=>{
        for(const video of allVideos){
            createVideo(video.aid, video.bvid, video.title, video.anime_id)
        }

        for(const comment of allComments){
            createComment(comment.id, comment.content, comment.video_aid)
        }
    })

    try{
        saveData()
        console.log('b站数据入库成功')
    }catch(error){
        console.error('b站数据入库异常:', error)
    }

}