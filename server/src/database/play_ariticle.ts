import db from './index.js';
import {type Article} from '../types/index.js';

//增
export function createArticle(id: number, title: string, content: string, anime_id: number, comment_count:number){
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO article (id, title, content, anime_id, comment_count) 
    VALUES (?, ?, ?, ?, ?)
  `)
    
  stmt.run(id, title, content, anime_id, comment_count)

}

//删
export function deleteArticleById(id: number) {
  const stmt = db.prepare('DELETE FROM article WHERE id = ?')
  stmt.run(id)
}

//改
export function updateArticleTitle(id: number, newTitle: string){
  const stmt = db.prepare('UPDATE video SET title = ? WHERE aid = ?')
  stmt.run(newTitle, id)
}

//查
export function getArticlesByAnimeId(anime_id: number): Article[] {
  const stmt = db.prepare('SELECT * FROM article WHERE anime_id = ?')
  return stmt.all(anime_id) as Article[]
}
