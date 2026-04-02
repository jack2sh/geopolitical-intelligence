# HarmonyOS Arm64 Reset Log Analyzer

鸿蒙Arm64复位日志智能分析系统 - 支持大规模日志的自动化解析、规则匹配与智能根因定位

## 功能特性

### 1. 日志接入与预处理
- ✅ 支持本地上传和URL拉取两种方式
- ✅ 自动解压、格式校验
- ✅ 流式预处理，提取设备/版本/时间/复位类型等元信息
- ✅ 原始日志持久化存储

### 2. 规则分析引擎
- ✅ 纯配置驱动，支持热更新
- ✅ 支持关键词/正则/字段匹配三种模式
- ✅ 流式解析大日志，不占满内存
- ✅ 输出错误标签、命中上下文、统计结果

### 3. 智能分析Agent
- ✅ 指纹哈希 + 向量相似度双重聚类
- ✅ 根因推理引擎
- ✅ 同版本/同模块/同设备关联分析

### 4. 结果可视化
- ✅ 深色主题技术运维风格界面
- ✅ 实时统计仪表盘
- ✅ 趋势图表分析
- ✅ 问题聚类展示

## 技术栈

### 后端
- **框架**: Express.js + TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL 14+
- **文件存储**: 本地文件系统（可扩展MinIO）

### 前端
- **框架**: React 19 + Vite
- **语言**: TypeScript
- **样式**: Tailwind CSS + shadcn/ui
- **状态管理**: TanStack Query
- **图表**: Recharts

## 快速开始

### 环境要求
- Node.js 18+
- PostgreSQL 14+
- pnpm 8+

### 安装依赖

```bash
# 安装前端依赖
cd frontend && pnpm install

# 安装后端依赖
cd backend && pnpm install
```

### 数据库配置

```bash
# 配置环境变量
cd backend
cp .env.example .env

# 运行数据库迁移
pnpm prisma migrate deploy

# 生成Prisma客户端
pnpm prisma generate

# 初始化规则数据
pnpm tsx prisma/seed.ts
```

### 启动服务

```bash
# 启动后端服务
cd backend
pnpm dev

# 启动前端服务
cd frontend
pnpm dev
```

访问 http://localhost:5173 查看系统界面

## 项目结构

```
/workspace
├── backend/                # 后端服务
│   ├── prisma/            # 数据库schema和迁移
│   ├── src/
│   │   ├── modules/       # 功能模块（日志、规则、聚类、统计）
│   │   ├── config/        # 配置文件
│   │   ├── middleware/    # 中间件
│   │   └── index.ts       # 入口文件
│   └── uploads/           # 上传文件存储
│
├── frontend/              # 前端应用
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── hooks/         # 自定义hooks
│   │   ├── pages/         # 页面
│   │   ├── types/         # 类型定义
│   │   └── lib/           # 工具库
│   └── index.css          # 全局样式
│
└── docs/                  # 文档
    └── product/
        └── features.md    # 产品需求文档
```

## API 接口

### 日志管理
- `POST /api/v1/logs/upload` - 上传日志文件
- `GET /api/v1/logs` - 获取日志列表
- `GET /api/v1/logs/:id` - 获取日志详情
- `GET /api/v1/logs/:id/result` - 获取分析结果
- `DELETE /api/v1/logs/:id` - 删除日志

### 规则配置
- `GET /api/v1/rules` - 获取规则列表
- `POST /api/v1/rules` - 创建规则
- `PUT /api/v1/rules/:id` - 更新规则
- `DELETE /api/v1/rules/:id` - 删除规则

### 统计分析
- `GET /api/v1/stats/overview` - 系统概览统计
- `GET /api/v1/stats/trends` - 趋势数据

### 问题聚类
- `GET /api/v1/clusters` - 聚类列表
- `GET /api/v1/clusters/:id` - 聚类详情

## 数据库设计

### 核心表
- **t_log_metadata** - 日志元信息
- **t_rule_config** - 规则配置
- **t_analysis_result** - 分析结果
- **t_issue_cluster** - 问题聚类
- **t_analysis_task** - 异步任务

## 预置规则

系统预置了8条常用规则：
1. 看门狗复位检测
2. 数据中止检测
3. 指令中止检测
4. 内存溢出检测
5. 空指针异常
6. 驱动崩溃检测
7. 死锁检测
8. 电源异常检测

## 性能指标

- 日均处理：100份 × 200MB 日志文件
- 支持最大单文件：500MB
- 存储保留：90天
- 响应时间：< 200ms

## 部署说明

### 生产环境配置
- 服务器：24核64GB、2TB SSD
- 网络：千兆内网
- 部署：Docker + Docker Compose
- 全内网离线部署，无外网依赖

## 开发计划

- [ ] MinIO对象存储集成
- [ ] Celery异步任务调度
- [ ] 智能分析Agent算法优化
- [ ] 日志导出功能
- [ ] 用户权限管理

## License

MIT

## 贡献

欢迎提交 Issue 和 Pull Request
