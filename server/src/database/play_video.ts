import db from './index.js';
import {type Video} from '../types/index.js';

//增
export function createVideo(aid: number, bvid: string, title: string, anime_id: number){
  const stmt = db.prepare(`
    INSERT INTO video (aid, bvid, title, anime_id) 
    VALUES (?, ?, ?, ?)
  `)
    
  stmt.run(aid, bvid, title, anime_id)

}

//删
export function deleteVideo(aid: number) {
  const stmt = db.prepare('DELETE FROM video WHERE aid = ?')
  stmt.run(aid)
}

//改
export function updateVideoTitle(aid: number, newTitle: string){
  const stmt = db.prepare('UPDATE video SET title = ? WHERE aid = ?')
  stmt.run(newTitle, aid)
}

//查
export function getVideosByAnimeId(anime_id: number): Video[] {
  const stmt = db.prepare('SELECT * FROM video WHERE anime_id = ?')
  return stmt.all(anime_id) as Video[]
}


