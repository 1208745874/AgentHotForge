import 'dotenv/config'
import { crawlBangumi } from '../crawler/bangumi/index.js';
import { crawlBilibili } from '../crawler/bilibili/index.js';
import { crawlZhihu } from '../crawler/zhihu/index.js';
import db from '../database/index.js'



db.prepare('DELETE FROM anime').run();
console.log('已清除所有旧数据')


console.log('bangumi开爬')
await crawlBangumi();
console.log('bangumi爬完')

console.log('知乎开爬')
await crawlZhihu();
console.log('知乎爬完')

