import db from './index.js'
import { type Anime } from '../types/index.js'

//增
export function createAnime(id: number, name_cn: string, created_at: string, score:number){
    const stmt = db.prepare(
        'INSERT INTO anime (id, name_cn, created_at, score) VALUES (?, ?, ?, ?)'
    )

    stmt.run(id, name_cn, created_at, score)
}

//删
export function deleteAnime(id: number){
    const stmt = db.prepare('DELETE FROM anime WHERE id = ?')
    stmt.run(id)
}

//改
export function updateAnime(id:number, name_cn:string){
    const stmt = db.prepare('UPDATE anime SET name_cn = ? WHERE id = ?')
    stmt.run(name_cn, id)
}

//查
export function getAllAnimes(): Anime[]{
    const stmt = db.prepare('SELECT * FROM anime')
    return stmt.all() as Anime[]
}
