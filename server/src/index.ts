import 'dotenv/config'
import app from './app.js'

import { validateEnv } from './config/index.js';

//环境变量校验
const env = validateEnv();

const PORT = process.env.PORT

app.listen(PORT, ()=>{
    console.log(`\n服务已启动:http://localhost:${PORT}`)
})