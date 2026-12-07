// src/crawler/common/http.ts
import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';


const proxyUrl = process.env.PROXY_URL;
const proxyAgent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;


//bangumi
export const proxyHttp = axios.create({
    timeout: 10000,
    httpsAgent: proxyAgent,
    headers:{
        'User-Agent': 'MyAwesomeCrawler/1.0 (https://github.com/yourname)', 
    }
});


//bilibili
export const normalHttp = axios.create({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://www.bilibili.com', 
  }
});

//知乎
export const zhihuHttp = axios.create({
  timeout: 10000,
  headers: {
        'Authorization': `Bearer ${process.env.ZHIHU_ACCESS_SECRET}`,
        'X-Request-Timestamp': Math.floor(Date.now() / 1000),
        'Content-Type': 'application/json',
  }
})