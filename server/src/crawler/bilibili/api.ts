import { normalHttp } from "../common/http.js"
import{type Video, type Comment} from '../../types/index.js'


//拿5个视频
export async function getVideos(name_cn:string, anime_id:number): Promise<Video[]>{
    try{
        const response = await normalHttp.get(
            'https://api.bilibili.com/x/web-interface/search/all/v2',
            {
                params:{
                    page:1,
                    order:'click',
                    keyword:name_cn + '动画',
                }
            }
        )

        const data = response.data.data.result

        const videoGroup = data.find(
            (item:any)=>item.result_type==='video'
        )

        const videos = videoGroup.data.slice(0,5)


        const returnVideos = await Promise.all(
            videos.map(async (item:any)=>{
                let title = ''

                try{
                    title = await getVideoTitle(item.bvid)
                }catch(err){
                    console.error(`获取视频标题失败: ${item.bvid}`, err)
                    title = '获取标题失败'
                }

                return{
                    aid: item.aid,
                    bvid: item.bvid,
                    title: title,
                    anime_id: anime_id
                }
            })
        )

        return returnVideos
    }catch(error){
        console.error('B站视频爬取失败:', error)
        return []
    }
}

//拿视频标题
async function getVideoTitle(bvid:string): Promise<string>{
    const response = await normalHttp.get(
        `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`
    )

    return response.data.data.title
}


//拿3个评论
export async function getComments(video_aid:number): Promise<Comment[]>{
    try{
        const response = await normalHttp.get(
            'https://api.bilibili.com/x/v2/reply',
            {
                params:{
                    type:1,
                    oid:video_aid,
                    pn:1,
                    sort:1
                }
            }
        )

        const d = response.data
        if (d.code !== 0) {
            console.log('爬取失败')
            return []
        }            
        const replies = d.data?.replies ?? []
        
        if(replies.length === 0) console.log('发现一个没评论的视频')

        return replies.slice(0,3).map((item:any)=>{
            return{
                id: item.rpid,
                content: item.content.message,
                video_aid: video_aid
            }
        })
    }catch(error){
        console.error('B站评论爬取失败:', error)
        return []
    }
}