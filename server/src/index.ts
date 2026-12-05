import express from 'express'
import {initDatabase} from './database/init.js'

const app = express()

try{
    initDatabase()
}catch(error){
    console.error('启动失败:', error)
    process.exit(1)
}





app.listen(3000, () => console.log('http://127.0.0.1:3000'))