# 鸿蒙Arm64复位日志分析系统

## 产品概述

一款专为鸿蒙系统设计的Arm64复位日志智能分析平台，支持大规模日志的自动化解析、规则匹配与智能根因定位，帮助运维团队快速定位设备复位问题，提升故障处理效率。

**目标用户**：鸿蒙设备运维工程师、技术支持团队

**核心价值**：
- 日均处理100份×200MB日志文件
- 自动识别复位类型、异常地址、栈信息
- 智能聚类相似问题，减少重复分析
- 规则引擎支持热配置，无需修改代码

---

## 核心功能

### 1. 日志接入与预处理

**功能描述**：支持多种方式接入日志，自动完成解压、格式校验和元信息提取。

**用户场景**：
- 运维工程师上传鸿蒙设备复位日志压缩包（.zip/.tar.gz）
- 系统自动解压并提取设备型号、系统版本、复位时间等关键信息
- 原始日志持久化存储，便于后续审计与回溯

**关键特性**：
- 支持本地上传和URL拉取两种方式
- 流式预处理，不占满内存
- 自动识别日志格式，提取设备信息

### 2. 规则分析引擎

**功能描述**：基于配置化规则，对日志进行关键词、正则、字段匹配，快速识别已知问题模式。

**用户场景**：
- 系统管理员配置关键词规则："看门狗复位"、"数据中止"等
- 日志上传后自动触发规则匹配，输出错误标签和命中上下文
- 支持导出分析结果供后续处理

**关键特性**：
- 纯配置驱动，支持热更新
- 流式解析大日志文件
- 输出标签、上下文、统计结果

### 3. 智能分析Agent

**功能描述**：利用指纹哈希和相似度聚类，自动发现未知问题模式并推理根因。

**用户场景**：
- 系统自动对异常类型+地址+栈帧生成指纹
- 相似问题聚类展示，帮助识别高频问题
- 自动推理根因：看门狗超时、驱动异常、死锁等

**关键特性**：
- 指纹哈希 + 向量相似度双重聚类
- 根因推理引擎
- 同版本/同模块/同设备关联分析

### 4. 结果可视化

**功能描述**：提供数据大屏展示分析结果、问题聚类统计和历史趋势。

**用户场景**：
- 管理员查看实时分析统计和问题分布
- 按版本/设备类型筛选问题聚类
- 导出分析报告

**关键特性**：
- 深色主题技术运维风格
- 图表展示统计结果
- 支持多维度筛选和查询

---

## 页面结构

### 1. 首页仪表盘 (Dashboard)
- **路径**：`/`
- **功能**：展示系统概览、实时统计、近期分析任务
- **组件**：统计卡片、趋势图表、任务列表

### 2. 日志上传 (Logs Upload)
- **路径**：`/logs/upload`
- **功能**：上传日志文件、配置预处理参数
- **组件**：文件上传区、参数配置表单

### 3. 日志列表 (Logs List)
- **路径**：`/logs`
- **功能**：查看历史日志记录、状态筛选
- **组件**：日志列表表格、筛选器、分页

### 4. 分析结果详情 (Analysis Detail)
- **路径**：`/logs/:id/result`
- **功能**：查看单份日志的详细分析结果
- **组件**：元信息卡片、规则分析结果、智能分析结果

### 5. 规则配置 (Rules Config)
- **路径**：`/rules`
- **功能**：管理规则配置、新增/编辑/删除规则
- **组件**：规则列表、规则编辑表单

### 6. 问题聚类 (Issue Clusters)
- **路径**：`/clusters`
- **功能**：查看问题聚类、相似问题统计
- **组件**：聚类列表、聚类详情卡片

---

## 数据模型

### LogMetadata（日志元信息）
```typescript
{
  id: string                 // 日志ID
  device_model: string       // 设备型号
  device_sn: string          // 设备序列号
  os_version: string         // 系统版本
  reset_time: Date           // 复位时间
  reset_type: string         // 复位类型
  file_path: string          // MinIO存储路径
  file_size: number          // 文件大小
  status: 'pending' | 'processing' | 'success' | 'failed'
  created_at: Date           // 上传时间
  updated_at: Date           // 更新时间
}
```

### RuleConfig（规则配置）
```typescript
{
  id: string                 // 规则ID
  name: string               // 规则名称
  type: 'keyword' | 'regex' | 'field'  // 规则类型
  pattern: string            // 匹配模式
  category: string           // 分类标签
  priority: number           // 优先级
  enabled: boolean           // 是否启用
  created_at: Date
  updated_at: Date
}
```

### AnalysisResult（分析结果）
```typescript
{
  id: string                 // 结果ID
  log_id: string             // 关联日志ID
  root_cause: string         // 根因描述
  cluster_id: string         // 聚类ID
  similar_count: number      // 相似问题数
  error_tags: string[]       // 错误标签
  matched_rules: string[]    // 命中规则
  context: object            // 命中上下文
  created_at: Date
}
```

### IssueCluster（问题聚类）
```typescript
{
  id: string                 // 聚类ID
  fingerprint: string        // 指纹哈希
  category: string           // 问题类别
  description: string        // 问题描述
  count: number              // 出现次数
  first_seen: Date           // 首次出现
  last_seen: Date            // 最近出现
  affected_versions: string[] // 影响版本
  affected_devices: string[] // 影响设备
}
```

---

## API端点

### 日志管理
- `POST /api/v1/logs` - 上传日志（支持文件和URL）
- `GET /api/v1/logs` - 获取日志列表
- `GET /api/v1/logs/:id` - 获取日志详情
- `GET /api/v1/logs/:id/result` - 获取分析结果
- `DELETE /api/v1/logs/:id` - 删除日志

### 规则配置
- `GET /api/v1/rules` - 获取规则列表
- `POST /api/v1/rules` - 创建规则
- `PUT /api/v1/rules/:id` - 更新规则
- `DELETE /api/v1/rules/:id` - 删除规则

### 分析任务
- `POST /api/v1/analyze/rule` - 触发规则分析
- `POST /api/v1/analyze/agent` - 触发智能分析
- `GET /api/v1/tasks/:id` - 获取任务状态

### 问题聚类
- `GET /api/v1/clusters` - 获取聚类列表
- `GET /api/v1/clusters/:id` - 获取聚类详情

### 统计数据
- `GET /api/v1/stats/overview` - 获取系统概览统计
- `GET /api/v1/stats/trends` - 获取趋势数据
