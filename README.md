# AceProject-Like System

一个面向内部团队协作的 Web 项目管理系统，包含专业 PM 能力：项目管理、完整 WBS、高级甘特图、团队工作日历、手动/自动排程切换，以及资源负载视图。

## 项目结构

- `frontend`：React + Vite + TypeScript 管理后台
- `backend`：NestJS + Prisma + PostgreSQL API 服务

## 目标能力

- 项目 CRUD 与项目级权限
- 多级 WBS 任务树
- 依赖关系与排程规则
- 甘特图高级交互
- 团队工作日历
- 资源负载统计

## 本地前置条件

- Node.js 20+
- npm 10+
- Git
- PostgreSQL 15+（仅 Prisma 模式需要）

## 计划中的启动命令

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run start:dev
```

## 后端持久化驱动

默认使用 `in-memory` 持久化，适合当前开发和演示。

如需切换到 Prisma 持久化，设置环境变量：

```bash
PERSISTENCE_DRIVER=prisma
```

Windows PowerShell 示例：

```powershell
$env:PERSISTENCE_DRIVER='prisma'
npm run start:dev
```

启用 Prisma 前仍需要：

- 配置 `DATABASE_URL`
- 执行 `npm run prisma:generate`
- 执行 `npm run prisma:migrate`

## 环境文件

- 后端示例环境文件：`backend/.env.example`
- 推荐先复制为：`backend/.env`

核心变量：

- `DATABASE_URL`
- `JWT_SECRET`
- `PERSISTENCE_DRIVER`

## 推荐启动顺序

### 最快可运行路径

1. 使用 `in-memory` 启动 backend
2. 启动 frontend
3. 用种子账号走完整 UI 流程
4. 再切到 `prisma` 做数据库模式验证

### 种子登录账号

- email: `admin@company.com`
- password: `Password123!`

## 联调与验收清单

详细清单见：

- `docs/plans/local-startup-checklist.md`

建议至少验证这些页面：

- Dashboard
- Projects
- WBS
- Gantt
- Milestones
- Resources
- Calendar
- Reports
- Activity
- Settings

## 当前状态

- 已初始化前后端基础骨架
- 已定义 Prisma 核心领域模型
- 已搭建认证模块与登录页基础代码
- 已支持通过环境变量切换持久化驱动
- 当前执行环境缺少 `git`、`node`、`npm`，因此尚未实际安装依赖或运行测试

## 编码约定

- 源码文件统一使用 UTF-8（建议无 BOM）
- 详细说明见：docs/plans/source-encoding-guidelines.md`r

