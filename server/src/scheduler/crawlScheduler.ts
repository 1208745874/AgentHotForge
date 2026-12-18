import 'dotenv/config'
import { crawlBangumi } from '../crawler/bangumi/index.js';
import { crawlBilibili } from '../crawler/bilibili/index.js';
import { crawlZhihu } from '../crawler/zhihu/index.js';
import db from '../database/index.js'

import cron from 'node-cron'

//启动一次爬虫
export async function runCrawler() {
  console.log('开始执行爬虫');

  try {
    console.log('Bangumi 开始');
    await crawlBangumi();
    console.log('Bangumi 完成');

    // console.log('Bilibili 开始');
    // await crawlBilibili();

    console.log('知乎开始');
    await crawlZhihu();
    console.log('知乎完成');

    console.log('所有爬虫执行完成');
  } catch (error) {
    console.error('爬虫执行失败:', error);
    throw error;
  }
}


// 启动定时清除番剧相关数据并爬虫
export function startCrawlerSchedule() {
  const cronExpression = process.env.CRAWL_CRON ?? '0 0 * * 0';

  if (!cron.validate(cronExpression)) {
    throw new Error(`无效的 Cron 表达式: ${cronExpression}`);
  }

  cron.schedule(cronExpression, async () => {
    console.log('定时爬虫触发');

    try {
      db.prepare('DELETE FROM anime').run();
      console.log('已清除所有旧数据')  
      await runCrawler();
    } catch (error) {
      console.error('定时爬虫执行失败:', error);
    }
  }, {
    timezone: 'Asia/Shanghai'
  });

  console.log(`爬虫定时任务已启动: ${cronExpression}`);
}