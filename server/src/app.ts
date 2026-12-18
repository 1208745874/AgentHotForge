import express from 'express'
import cors from 'cors'

import { initDatabase } from './database/init.js'
import { startCrawlerSchedule } from './scheduler/crawlScheduler.js'

import agentRouter from './routes/agent.js'
import materialRouter from './routes/material.js'


const app = express()
app.use(cors())
app.use(express.json())

initDatabase()
startCrawlerSchedule()



app.use('/api', agentRouter)

app.use('/material', materialRouter)

export default app