import axios from 'axios';
import { chromium, type Browser } from 'playwright';

const ACCESS_SECRET = '70983e683568bc9453d5dd2acf53f2b2cbdee9bb'; 
const QUERY = '学生会也有洞';

 
let browser: Browser | null = null;


//初始化brower
async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await chromium.launch({ 
      headless: true, 
      executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      // 👇 内置启动参数，禁用自动化控制特征
      args: [
        '--disable-blink-features=AutomationControlled',
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });
  }
  return browser;
}



//去拿到文章正文
export async function getZhihuArticleText(url: string): Promise<string> {
  const b = await getBrowser();
  const context = await b.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'zh-CN',
    viewport: { width: 1280, height: 800 },
  });


  await context.addInitScript(() => {
    // 把 webdriver 属性改为 false
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    // 伪装语言和插件
    Object.defineProperty(navigator, 'languages', { get: () => ['zh-CN', 'zh'] });
    Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
  });

  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // 使用更稳健的选择器
    const body = page.locator('[class*="RichText"], .RichContent-inner').first();
    await body.waitFor({ state: 'visible', timeout: 15000 });
    
    await page.waitForTimeout(1000);

    const text = await body.innerText();
    return text.trim().replace(/\n{3,}/g, '\n\n');
  } finally {
    await context.close(); 
  }
}







async function searchZhihu() {
  const timestamp = Math.floor(Date.now() / 1000);

  try {
    const response = await axios.get('https://developer.zhihu.com/api/v1/content/zhihu_search', {
      headers: {
        'Authorization': `Bearer ${ACCESS_SECRET}`,
        'X-Request-Timestamp': `${timestamp}`,
        'Content-Type': 'application/json',
      },
      params: { Query: QUERY, Count: 3 },
    });
    
    console.log('搜索接口请求成功');
    const urls = response.data.Data.Items.map((item: any) => item.Url);

    for (const url of urls) {
      try {
        console.log(`\n正在抓取: ${url}`);
        const i = await getZhihuArticleText(url);
        console.log(`[成功] 抓取到 ${i.length} 个字符，预览:\n${i.slice(0, 100)}...\n`);
      } catch (err: any) {
        console.error(`[失败] 抓取 ${url} 出错:`, err.message);
      }
      // 延迟 2 秒，防止触发风控
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

  } catch (error: any) {
    console.error('搜索请求出错:', error.message);
  } finally {
    if (browser) {
      await browser.close();
      browser = null;
    }
    console.log('任务全部结束，浏览器已关闭。');
  }
}


searchZhihu();