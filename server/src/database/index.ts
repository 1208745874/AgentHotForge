import Database from 'better-sqlite3'
import path from 'node:path'
import fs from 'node:fs'

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'brainchild.db')
const dbDir = path.dirname(DB_PATH)
if(!fs.existsSync(dbDir)){
    fs.mkdirSync(dbDir, {recursive: true})
}

const db = new Database(DB_PATH)

db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')

export default db