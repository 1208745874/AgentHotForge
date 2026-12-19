# 三生万梗 · Brainchild

多 Agent 二次元热点创意工坊：抓取 Bangumi / 知乎素材，由洞察、策划、创作三个 Agent 生成内容方案。

## 环境要求

- Node.js **22.12+**（推荐 22 LTS 或 24），使用 npm
- 一个可用的 DeepSeek API Key
- 抓取知乎文章需要本机安装 Chrome；路径为 `C:\Program Files\Google\Chrome\Application\chrome.exe`，其他系统或路径请修改.env
- 可选：知乎开发者 API Token（`ZHIHU_ACCESS_SECRET`）；不填时只能抓取 Bangumi 素材，抓不到知乎文章

## 快速开始

### 1. 安装依赖

在项目根目录执行：

```bash
npm --prefix server install
npm --prefix web install
```

### 2. 配置环境变量

打开 `server/.env`，至少填写：

```dotenv
DEEPSEEK_API_KEY=你的 DeepSeek Key
```

补充说明：

- `PORT` 建议保持 `3000`，因为前端开发代理默认连接 `3000`。
- `ZHIHU_ACCESS_SECRET` 可留空，但留空后抓不到知乎文章。
- 访问 Bangumi 需要代理时，自行在 `server/.env` 中添加 `PROXY_URL=...`。

### 3. 启动项目

打开两个终端，在项目根目录分别执行：

```bash
npm run dev:server
```

```bash
npm run dev:web
```

浏览器访问 <http://localhost:5173>。

### 4. 首次准备素材

后端首次启动会自动创建数据库表。确保后端启动过一次后，再打开一个终端执行：

```bash
cd server
npx tsx src/scripts/testCrawler.ts
```

注意：该命令会清空已有番剧数据后重新抓取。

## 简单使用

- **热点素材池**：查看抓取到的番剧、吐槽和知乎文章。
- **创意工坊**：点击开始创作，查看 Agent 执行过程和生成结果。
- **历史档案**：查看终稿、导出内容、回放 Agent 对话。