import db from './index.js';
import { type Comment } from '../types/index.js';

// 增
export function createComment(id: number, content: string, video_aid: number) {
  const stmt = db.prepare(
    'INSERT INTO comment (id, content, video_aid) VALUES (?, ?, ?)'
  );
  stmt.run(id, content, video_aid);
}

// 删
export function deleteComment(id: number) {
  const stmt = db.prepare('DELETE FROM comment WHERE id = ?');
  stmt.run(id);
}

// 改
export function updateComment(id: number, newContent: string) {
  const stmt = db.prepare('UPDATE comment SET content = ? WHERE id = ?');
  stmt.run(newContent, id);
}

// 查（查某个视频的所有评论）
export function getCommentsByVideoAid(video_aid: number): Comment[] {
  const stmt = db.prepare('SELECT * FROM comment WHERE video_aid = ?');
  return stmt.all(video_aid) as Comment[];
}