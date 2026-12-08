# 拾页 · 校园阅读记录

一款基于 uni-app + Vue3 的移动端阅读记录应用，用于管理个人书单、记录每日阅读进度与读书笔记，并通过打卡与数据统计帮助用户养成阅读习惯。支持 H5 与 Android（APK）端，配套 Node.js 后端与共享 AI 阅读助手。

## 功能特性

- 书籍管理：添加、编辑、删除，按阅读状态筛选与关键词搜索
- 阅读记录：按书籍记录页数、时长、日期与感想，支持编辑、删除
- 每日打卡：首页一键打卡，打卡状态实时变化
- 阅读统计：阅读天数、分类占比、累计时长、日均时长等
- 账号体系：注册 / 登录，密码 bcrypt 哈希，JWT 令牌鉴权
- 数据隔离：书籍、记录、笔记均按 `user_id` 过滤；提供幂等迁移脚本
- 主题换肤：四套主题；头像选择
- 多端运行：H5 / Android（uni-app 云打包 APK），rpx 自适应布局
- 双数据源：优先请求云端后端，接口不可用时回退本地缓存

## AI 阅读助手（可选，需部署 agent-hub）

助手以 SSE 流式输出，支持：

- 阅读数据问答（书单、时长、统计，数据均来自当前账号）
- 基于个人资料库的 RAG 问答，回答附原文引用来源
- 笔记生成并保存、阅读计划生成（写操作需确认卡片二次确认）
- 多轮会话、长对话自动摘要、用户画像缓存

> Agent 服务为独立项目（FastAPI + DeepSeek Function Calling），通过 `/agent/v1` 同源反代；未部署时 App 其余功能不受影响。

## 技术栈

- 前端：uni-app + Vue3（HBuilderX）
- 后端：Node.js + Express + SQLite（Node 22.5+ 内置 `node:sqlite`）
- 认证：bcryptjs + jsonwebtoken
- AI：FastAPI + OpenAI 兼容接口（DeepSeek）、中文二元组检索、SSE

## 目录结构

```
shiye-reading-record/
├─ frontend/          # uni-app 前端
│  ├─ pages/          # 页面（含 assistant 助手页、library 资料库）
│  ├─ services/       # 请求封装、agentService（SSE）
│  ├─ utils/          # Markdown 渲染等工具
│  ├─ store/          # 登录态与主题状态
│  └─ theme/          # 四套主题变量
├─ backend/
│  ├─ src/            # 路由、鉴权、数据库
│  ├─ migrations/     # 幂等数据库迁移（user_id 隔离等）
│  └─ .env.example    # 环境变量示例
└─ README.md
```

## 快速开始

### 后端

需要 Node.js 22.5 及以上版本。

```bash
cd backend
npm install
cp .env.example .env   # 填入随机 JWT_SECRET
npm start
```

服务默认运行在 `http://localhost:3000`，接口前缀 `/api`，健康检查：

```bash
curl http://localhost:3000/api/health
```

### 前端

1. 使用 HBuilderX 导入 `frontend` 目录。
2. 配置后端地址（二选一）：
   - 构建时注入环境变量 `VITE_API_BASE`（如 `https://your-domain/api`）；
   - 或在 App「我的」页切换数据源 / 用 `uni.setStorageSync('apiBaseUrl', ...)` 覆盖。
3. 运行到浏览器（H5）、微信开发者工具或 Android 真机。

> 真机调试时不要使用 `localhost`，请改为电脑局域网 IP 或已部署服务器地址。

### Android 打包

使用 HBuilderX 云打包（公共测试证书已停用，可使用云端证书），包名 `com.anli.readingrecord`。

## 接口列表

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/users/register` | 注册 |
| POST | `/api/users/login` | 登录 |
| GET | `/api/users/me` | 当前用户（需 JWT） |
| GET/POST | `/api/books` | 书籍列表 / 新增 |
| PUT/DELETE | `/api/books/:id` | 更新 / 删除书籍 |
| GET/POST | `/api/records` | 阅读记录列表 / 新增 |
| PUT/DELETE | `/api/records/:id` | 更新 / 删除记录 |
| GET | `/api/stats` | 统计数据 |

## 部署要点

- 生产环境必须通过环境变量设置随机 `JWT_SECRET`（代码中的开发默认值仅用于本地）。
- 数据库文件 `backend/data/` 与 `.env` 不入库；迁移脚本可重复执行。
- 线上由 nginx 反向代理 `/api` 与 `/agent/`，Agent 的 SSE 需关闭缓冲并放宽超时。

## 安全说明

本仓库仅包含源代码，不含服务器地址、密钥、数据库数据与个人隐私信息。部署时请自行创建 `.env` 并设置 `JWT_SECRET`，不要将真实配置提交到仓库。

## License

仅用于课程学习与个人作品展示。
