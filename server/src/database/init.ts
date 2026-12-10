import db from './index.js'
import path from 'node:path'
import fs from 'node:fs'

export function initDatabase() {
    const migrationsDir = path.join(process.cwd(), 'migrations')

    if(!fs.existsSync(migrationsDir)) {
        throw new Error(`迁移文件未找到:${migrationsDir}`)
    }

    const sqlFiles = fs.readdirSync(migrationsDir)
        .filter(file => file.endsWith('.sql'))
        .sort()

    console.log('正在初始化数据库...')

    const runInit = db.transaction(() => {
        for(const file of sqlFiles){
            const sqlPath = path.join(migrationsDir, file)
            const sqlContent = fs.readFileSync(sqlPath, 'utf-8')
            console.log(`  -> 正在执行:${file}`)
            db.exec(sqlContent)
        }
    })

    try{
        runInit()
        console.log('数据库初始化完成,所有迁移文件已应用')
    }catch(error){
        console.error('初始化失败,已回滚:', error)
        throw error
    }
}
