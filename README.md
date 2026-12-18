# 三生万梗 · Brainchild

> 多 Agent 二次元热点创意工坊：从热点素材采集，到趋势洞察、创意策划、内容创作与自评打磨，一站式生成可发布的内容方案。

**Brainchild（三生万梗）** 是一个前后端分离的 AI 创意生产项目。后端爬取 Bangumi 与知乎的番剧热点素材，由「洞察 Agent → 策划 Agent → 创作 Agent」组成的工作流依次接力，通过 SSE 把执行过程实时推送给前端；前端提供创意工坊、热点素材池与历史档案三个页面，支持导出成品与回放完整 Agent 对话。

---

## ✨ 功能特性

- **热点素材采集**：定时从 Bangumi 抓取热门番剧及吐槽，从知乎按番剧名搜索文章并抽取正文，统一落库 SQLite。
- **多 Agent 协作流水线**：基于 LangGraph 的 `洞察 → 策划 → 创作` 有向工作流，每个 Agent 都带有专属工具与系统提示词。
- **自评迭代**：创作 Agent 按格式输出版本并自评打分，评分未达标时自动带入上一版草稿重写，最多生成 3 版。
- **SSE 实时推流**：`POST /api/generate` 以 SSE 流式推送最新状态，前端实时展示当前阶段、思考看板、迭代版本与最终成品。
- **素材池**：按平台、番剧、关键词筛选，按热度 / 评分 / 评论数排序；热度口径为 `Bangumi 评分 × 10 + 知乎评论总数 ÷ 10 + 吐槽条数`。
- **历史档案与回放**：所有创意方案自动归档，可回放 Agent 对话、工具调用与日志时间线，并查看素材溯源。
- **多种格式导出**：支持导出纯文本、完整方案 Markdown、小红书文案、分镜表、抖音脚本。
- **定时维护**：默认每周日 00:00（Asia/Shanghai）清空番剧数据并重新爬取，由 `node-cron` 驱动。

---

## 🧭 工作流总览

```
定时爬虫 / 手动爬虫
        │
        ▼
 Bangumi 番剧 + 吐槽 ──► SQLite (anime / teasing)
 知乎文章正文        ──► SQLite (article)
        │
        ▼
 ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐
 │  洞察 Agent   │───►│  策划 Agent   │───►│      创作 Agent       │
 │ 找热点与关键词 │    │ 定话题/角度/形式│    │ 写稿 → 自评 → 不满意重写 │
 └──────────────┘    └──────────────┘    └──────────┬───────────┘
                                                     │ 评分 ≥ 90 或已 3 版
                                                     ▼
                                creative_runs / agent_logs 落库 → 历史档案回放
```

### 三个 Agent 与工具

| Agent | 系统角色 | 可用工具 | 产出 |
| --- | --- | --- | --- |
| 洞察 Agent | 二次元趋势分析师 | `get_trending_topics`（读取全部番剧、吐槽、文章）、`analyze_keywords`（提取 3–5 个核心关键词） | 结构化洞察报告：热门话题、番剧名、爬取时间、相关文章标题、关键词、趋势判断 |
| 策划 Agent | 二次元内容创意总监 | `generate_angle`（生成 3 个切入角度）、`match_format`（匹配短视频脚本 / 表情包文案 / 段子 / 二创图文） | 带元数据的创意策划案（选定话题、内容形式、溯源番剧/时间/文章） |
| 创作 Agent | 金牌内容写手 | `write_script`（按角度与形式写初稿）、`add_humor`（植入网络热梗润色） | `【自我评分】【扣分原因】【最终成品】` |

编排图定义在 `server/src/graph/orchestrator.ts`：`START → insight → planning → creation →（条件路由）`。当最新一版自评 `score >= 90` 或 `draftHistory.length >= 3` 时结束，否则回到 `creation` 重写。

---

## 🧰 技术栈

| 层 | 技术 |
| --- | --- |
| 后端 | Node.js + TypeScript、Express 5、LangChain / LangGraph、better-sqlite3、node-cron、Playwright、axios、zod |
| 模型 | DeepSeek（通过 `@langchain/openai` 的 `ChatOpenAI` 调用，默认 `deepseek-chat`） |
| 前端 | Vue 3 + TypeScript、Vite、Vue Router、Pinia、Element Plus |
| 数据 | SQLite（WAL 模式），迁移 SQL 位于 `server/migrations/` |

---

## 📁 目录结构

```text
Brainchild/
├── package.json                 # 根目录脚本（聚合 server / web）
├── README.md
├── server/                      # 后端：爬虫 + Agent 编排 + API
│   ├── .env.example
│   ├── migrations/              # 建表 SQL
│   │   ├── 001_material.sql     # anime / teasing / video / comment / article
│   │   └── 002_agents.sql       # creative_runs / agent_logs
│   ├── data/                    # SQLite 数据库（运行时生成，已 gitignore）
│   └── src/
│       ├── index.ts             # 启动入口
│       ├── app.ts               # Express 应用、路由挂载、定时任务
│       ├── agents/              # 三个 Agent 定义与模型实例
│       ├── graph/               # LangGraph 节点、编排器、日志落库工具
│       ├── tools/               # Agent 工具（洞察 / 策划 / 创作）
│       ├── crawler/             # bangumi / zhihu / bilibili 爬虫
│       ├── database/            # 各表 DAO 与初始化
│       ├── routes/              # /api 与 /material 路由
│       ├── scheduler/           # 定时爬虫
│       └── types/               # 状态、记录、工具类型
└── web/                         # 前端：Vue 3 单页应用
    ├── .env.example
    ├── vite.config.ts           # /api、/material 开发代理
    └── src/
        ├── views/               # 创意工坊 / 热点素材池 / 历史档案
        ├── components/          # 页面组件（create / history / materials / common）
        ├── api/                 # 接口封装与 SSE 消费
        ├── composables/         # 生成流程、日志回放
        ├── utils/               # 导出、Markdown、日期、文本处理
        └── routes/              # 前端路由
```

---

## 🚀 快速开始

### 环境要求

- Node.js 20+（建议 22 LTS）与 npm
- 一个可用的 DeepSeek API Key
- 可选：本机 Google Chrome（知乎文章正文抓取用 Playwright 启动，默认路径写死为 Windows 的 `C:\Program Files\Google\Chrome\Application\chrome.exe`，其他系统/路径需修改 `server/src/crawler/common/playwright.ts`）
- 可选：代理（访问 Bangumi / 知乎需要时）

### 1. 安装依赖

根目录本身没有依赖，前后端分别安装：

```bash
npm --prefix server install
npm --prefix web install
```

### 2. 配置环境变量

复制模板并填写：

```bash
cp server/.env.example server/.env
# Windows PowerShell: Copy-Item server/.env.example server/.env
```

`server/.env` 至少需要：

```dotenv
DEEPSEEK_API_KEY=your_deepseek_key
```

常用变量说明：

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PORT` | 后端监听端口 | `3000` |
| `DEEPSEEK_API_KEY` | DeepSeek API Key（必填，否则 Agent 调用失败） | — |
| `DEEPSEEK_MODEL` | 模型名称 | `deepseek-chat` |
| `DB_PATH` | SQLite 数据库文件路径 | `./data/brainchild.db` |
| `ZHIHU_ACCESS_SECRET` | 知乎开发者 API 的 Bearer Token，抓取文章时使用 | — |
| `PROXY_URL` | Bangumi 请求使用的代理地址（代码中读取，`.env.example` 未列出） | — |
| `CRAWL_CRON` | 定时爬虫 Cron 表达式，时区固定 `Asia/Shanghai` | `0 0 * * 0`（每周日 0 点） |

> 说明：`.env.example` 中的 `RUN_TIMEOUT_MS`、`SCORE_THRESHOLD`、`MAX_VERSIONS`、`DEEPSEEK_BASE_URL`、`HTTPS_PROXY`、`LOG_LEVEL` 目前为预留项；超时（90s）、评分阈值（90）、最大版本数（3）和模型地址（`https://api.deepseek.com`）在代码中写死。

前端无需密钥，开发环境直接通过 Vite 代理访问后端（`/api` → `http://127.0.0.1:3000`，`/material/` → 同地址）。如构建产物部署到其他域名，可复制 `web/.env.example` 为 `web/.env` 并设置 `VITE_API_BASE`。

### 3. 启动开发环境

需要两个终端：

```bash
# 终端 1：启动后端（tsx watch）
npm run dev:server

# 终端 2：启动前端（Vite）
npm run dev:web
```

- 后端：<http://localhost:3000>
- 前端：<http://localhost:5173>

> 根目录的 `npm run dev` 目前等价于 `npm run dev:server`，只启动后端，前端需要另开终端运行 `npm run dev:web`。

### 4. 准备素材数据

后端启动时会自动执行数据库迁移并注册定时爬虫，但**不会立即爬取**。首次使用可以先手动执行一次爬虫（会先清空 `anime` 表，再抓 Bangumi 与知乎）：

```bash
cd server
npx tsx src/testCrawler.ts
```

也可以等待 `CRAWL_CRON` 触发，或通过接口查看已有素材。

### 5. 使用

1. 打开 <http://localhost:5173>，进入「创意工坊」，点击「开始创作」；
2. 页面通过 SSE 实时展示洞察 → 策划 → 创作各阶段与迭代版本；
3. 完成后自动归档，在「历史档案」中查看终稿、导出文件与 Agent 对话回放；
4. 「热点素材池」可浏览与筛选已抓取的番剧、吐槽和知乎文章。

---

## 🏗️ 构建与运行

```bash
# 类型检查 + 构建前后端
npm run build

# 启动后端（需先 build，读取 server/dist）
npm --prefix server run start

# 预览前端构建产物
npm --prefix web run preview
```

`web/dist` 为纯静态产物，可交给任意静态服务器；跨域部署时需设置 `VITE_API_BASE` 或反向代理 `/api` 与 `/material`。

### 根目录脚本一览

| 脚本 | 作用 |
| --- | --- |
| `npm run dev` | 启动后端开发服务（不启动前端） |
| `npm run dev:server` | 启动后端 `tsx watch` |
| `npm run dev:web` | 启动前端 Vite 开发服务器 |
| `npm run build` | 依次构建后端与前端 |
| `npm run typecheck` | 前后端 TypeScript 检查 |
| `npm run lint` | 后端 oxlint |
| `npm run test` | 后端测试（`server/test/**/*.test.ts`，当前仓库尚未包含测试文件） |
| `npm run check` | `typecheck + lint + test` |

> 注：根目录 `package.json` 中保留的 `crawl`、`orchestrate`、`db:dump` 三个脚本在 `server/package.json` 中暂无对应实现，执行会失败；手动爬取请使用上面的 `npx tsx src/testCrawler.ts`。

---

## 🔌 接口说明

### 内容生成与历史

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/generate` | 触发一次 Agent 流水线，响应为 `text/event-stream`。事件数据格式：`{"status":"running","runId":"...","state":{...}}`，结束时发送 `{"status":"done","runId":"..."}`，失败/超时发送 `{"status":"error","message":"..."}`。服务端超时 90 秒，前端兜底 120 秒 |
| `GET` | `/api/history` | 获取历史记录列表（`id`、`topic`、`format`、`created_at`），按时间倒序 |
| `GET` | `/api/history/:runId` | 获取单条记录详情，含解析后的 `source_materials`、`brainstorm_board` 及关联的 `logs`（Agent 对话 / 工具调用日志） |

### 素材数据

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/material/anime` | 获取全部番剧（`id`、`name_cn`、`created_at`、`score`） |
| `GET` | `/material/teasing/:animeId` | 获取某番剧的 Bangumi 吐槽 |
| `GET` | `/material/article/:animeId` | 获取某番剧的知乎文章 |

---

## 🗄️ 数据表

数据库默认位于 `server/data/brainchild.db`，启动时按文件名顺序自动执行 `server/migrations/*.sql`（均为 `CREATE TABLE IF NOT EXISTS`）。

- **素材表**：`anime`（番剧及评分）、`teasing`（Bangumi 吐槽）、`article`（知乎文章及评论数）、`video` / `comment`（B 站视频与评论，表结构保留）
- **业务表**：`creative_runs`（一次生成的完整记录：话题、形式、溯源素材、洞察报告、策划案、终稿、脑暴看板、时间）、`agent_logs`（按 `run_id` 记录各 Agent 的 AI 消息、工具调用与工具结果，用于回放）

表关系：`teasing`、`article` 通过 `anime_id` 关联 `anime` 并级联删除；`comment` 通过 `video_aid` 关联 `video`。

---

## 🕷️ 爬虫说明

- **Bangumi**：调用 `next.bgm.tv` 的热门番剧接口取前 10 部，再逐部取前 10 条吐槽；使用 `PROXY_URL` 代理（如配置）。
- **知乎**：用 `ZHIHU_ACCESS_SECRET` 调动知乎搜索 API，按番剧中文名取评论数最高的 3 篇文章，再用 Playwright 打开页面抽取正文。
- **B 站**：视频/评论爬虫代码已实现，但当前调度器 `runCrawler()` 中已注释掉，默认不执行。
- **定时任务**：每次触发会先 `DELETE FROM anime`（级联清理吐槽/文章等），再执行 Bangumi + 知乎爬取。手动脚本 `server/src/testCrawler.ts` 行为相同。

> 爬取第三方站点请遵守目标站点的使用条款与 robots 约定，并控制请求频率（代码内每部番剧间隔 1.5 秒）。

---

## 📝 开发提示

- 后端 ESM + TypeScript 使用 `NodeNext`，相对导入必须带 `.js` 扩展名。
- Agent 的最终输出依赖约定格式（`【自我评分】XX分`、`【最终成品】`、`【选定话题】` 等），修改系统提示词时请同步检查 `server/src/graph/*.node.ts` 中的正则解析。
- `server/src/config/` 目前为空占位；配置通过 `process.env` 读取。
- 根目录 `docs/` 当前无内容且被 `.gitignore` 忽略。
- 提交代码前请勿包含 `server/.env`、`server/data/` 下的数据库文件与 `node_modules/`。

---

## 📄 许可

本项目暂未指定开源许可证，默认仅用于学习与内部使用。
