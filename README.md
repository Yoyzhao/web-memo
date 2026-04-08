# 网页版备忘录 (Web Memo)

一个基于 React + Node.js 的轻量级备忘录应用，支持文件夹管理、图片附件、提醒通知和深色模式。

## 功能特性

- **文件夹管理** - 创建、编辑、删除文件夹
- **备忘录 CRUD** - 创建、查看、编辑、删除备忘录
- **图片附件** - 为备忘录添加图片
- **提醒通知** - 设置提醒时间，支持浏览器通知
- **深色/浅色模式** - 一键切换主题
- **跨浏览器同步** - SQLite 数据库存储，所有浏览器共享数据

## 技术栈

### 前端
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand (状态管理)

### 后端
- Node.js
- Express
- sql.js (SQLite WebAssembly)

## 项目结构

```
e:\Desktop\Workspace\Todo\
├── web-memo/                 # 前端项目
│   ├── src/
│   │   ├── components/        # React 组件
│   │   ├── services/          # API 服务
│   │   ├── stores/            # Zustand 状态管理
│   │   └── types/             # TypeScript 类型
│   └── package.json
│
├── web-memo-server/          # 后端项目
│   ├── server.js              # Express 服务器
│   ├── data/                  # SQLite 数据库文件
│   │   └── web-memo.db
│   └── package.json
│
└── 需求文档/                   # 需求文档
```

## 本地开发启动

### 1. 启动后端服务器

```bash
cd e:\Desktop\Workspace\Todo\web-memo-server
npm install
npm start
```

后端服务启动后运行在 http://localhost:3001

### 2. 启动前端开发服务器

```bash
cd e:\Desktop\Workspace\Todo\web-memo
npm install
npm run dev
```

前端服务启动后运行在 http://localhost:5173 (或 5174)

### 3. 访问应用

打开浏览器访问 http://localhost:5173

## 数据存储

- **数据库文件**: `web-memo-server/data/web-memo.db`
- **存储方式**: SQLite，支持跨浏览器数据共享
- **图片存储**: Base64 编码存储在数据库 images 表中

## 注意事项

1. 后端服务器必须保持运行，否则前端无法正常工作
2. 数据库文件会随数据量增长，建议定期备份
3. 关闭服务器前请确保数据已保存