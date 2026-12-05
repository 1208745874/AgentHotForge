import db from './index.js';
import{type Teasing} from '../types/index.js';

// 增
export function createTeasing(id: number, content: string, anime_id: number) {
  const stmt = db.prepare(
    'INSERT INTO teasing (id, content, anime_id) VALUES (?, ?, ?)'
  );
  stmt.run(id, content, anime_id);
}

// 删
export function deleteTeasing(id: number) {
  const stmt = db.prepare('DELETE FROM teasing WHERE id = ?');
  stmt.run(id);
}

// 改
export function updateTeasing(id: number, newContent: string) {
  const stmt = db.prepare('UPDATE teasing SET content = ? WHERE id = ?');
  stmt.run(newContent, id);
}

// 查（查某个番剧的所有吐槽）
export function getTeasingsByAnimeId(anime_id: number): Teasing[] {
  const stmt = db.prepare('SELECT * FROM teasing WHERE anime_id = ?');
  return stmt.all(anime_id) as Teasing[];
}