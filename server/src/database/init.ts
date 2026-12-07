import db from './index.js'
import path from 'node:path'
import fs from 'node:fs'

export function initDatabase() {
    const sqlPath = path.join(process.cwd(), 'migrations', '001_material.sql')

    if(!fs.existsSync(sqlPath)) {
        throw new Error(`SQL文件未找到:&{sqlPath}`)
    }

    const sqlContent = fs.readFileSync(sqlPath, 'utf-8')

    console.log('正在初始化数据库...')

    const runInit = db.transaction(() => {
        db.exec(sqlContent)
    })

    try{
        runInit()
        console.log('数据库初始化完成')
    }catch(error){
        console.error('初始化失败,已回滚:', error)
        throw error
    }
}
