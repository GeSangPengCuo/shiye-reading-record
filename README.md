# 拾页 · 校园阅读记录

一款基于 uni-app + Vue3 的移动端阅读记录应用，用于管理个人书单、记录每日阅读进度与读书笔记，并通过打卡与数据统计帮助用户养成阅读习惯。支持微信小程序、H5 网页与 Android 端。

## 功能特性

- 书籍管理：添加、编辑、删除，支持按阅读状态筛选与关键词搜索
- 阅读记录：按书籍记录页数、时长、日期与感想，支持编辑、删除
- 每日打卡：首页一键打卡，打卡后状态实时变化
- 阅读统计：本周阅读天数柱状图、分类占比、累计记录
- 账号体系：注册 / 登录，密码 bcrypt 哈希，JWT 令牌鉴权
- 主题换肤：治愈温暖、沉静文艺、清新自然、极简素雅四套主题
- 多端运行：微信小程序 / H5 / Android，使用 rpx 自适应布局
- 双数据源：优先请求云端后端，接口不可用时自动回退本地缓存

## 技术栈

- 前端：uni-app + Vue3（HBuilderX）
- 后端：Node.js + Express + node:sqlite（Node 22.5+ 内置数据库）
- 认证：bcryptjs + jsonwebtoken

## 目录结构

```
shiye-reading-record/
├─ frontend/          # uni-app 前端
│  ├─ pages/          # 页面
│  ├─ components/     # 通用组件
│  ├─ services/       # 数据请求与本地存储
│  ├─ store/          # 登录态与主题状态
│  └─ theme/          # 四套主题变量
├─ backend/           # Node.js 后端
│  ├─ src/            # 路由与数据库
│  └─ .env.example    # 环境变量示例
├─ README.md
└─ .gitignore
```

## 快速开始

### 后端

需要 Node.js 22.5 及以上版本（使用内置 node:sqlite）。

```bash
cd backend
npm install
npm start
```

服务默认运行在 `http://localhost:3000`，接口前缀为 `/api`，健康检查：

```bash
curl http://localhost:3000/api/health
```

可通过环境变量配置端口、密钥与数据库路径（参考 `backend/.env.example`）：

```bash
PORT=3000 JWT_SECRET=your-secret DB_PATH=./data/reading.db npm start
```

### 前端

1. 使用 HBuilderX 导入 `frontend` 目录。
2. 在 `frontend/services/request.js` 中配置后端地址 `DEFAULT_BASE_URL`（默认 `http://localhost:3000/api`）。
3. 运行到浏览器（H5）、微信开发者工具或 Android 真机。

> 真机调试时请将后端地址改为电脑局域网 IP 或已部署的服务器地址，不要使用 `localhost`。

## 接口列表

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/users/register` | 注册 |
| POST | `/api/users/login` | 登录 |
| GET | `/api/users/me` | 当前用户（需 JWT） |
| GET | `/api/books` | 书籍列表 |
| POST | `/api/books` | 添加书籍 |
| GET | `/api/records?bookId=` | 某本书的阅读记录 |
| POST | `/api/records` | 添加阅读记录 |
| PUT | `/api/records/:id` | 更新记录 |
| DELETE | `/api/records/:id` | 删除记录 |
| GET | `/api/stats` | 统计数据 |

## 安全说明

本仓库仅包含源代码，不含服务器配置、密钥、数据库数据与个人隐私信息。部署时请自行创建 `.env` 并设置 `JWT_SECRET`，不要将真实配置提交到仓库。

## License

仅用于课程学习与个人作品展示。