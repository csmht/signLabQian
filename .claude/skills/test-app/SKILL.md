---
name: test-app
description: >
  项目级应用测试技能。使用 playwright-cli（非 MCP）测试广工大实验教学系统。
  当用户说"测试"、"test"、"验证页面"、"检查功能"、"跑一下"、"看看效果"、"打开浏览器"时触发。
  也适用于：调试前端 bug、验证表单提交流程、检查页面渲染、导航测试、登录测试。
  使用有头浏览器 + 持久化状态，支持 auth 状态复用。
disable-model-invocation: true
---

# 广工大实验教学系统 — 测试指南

本技能使用 `playwright-cli`（全局已安装）对项目进行实际浏览器测试。

## 开始测试前：查询经验文件

**每次测试前，先查询 [learnings.md](learnings.md) 了解已知经验**。

该文件包含经验索引和历史记录，可帮助你复用已有模式，避免重复踩坑。

## 测试全流程

每次测试会话遵循以下完整流程：**环境准备 → 测试执行 → 环境清理**

### 步骤 1：环境准备（端口检查 + 启动服务器）

**启动前必须检查 5174 端口**，确保运行的是本项目而非其他项目：

```bash
# 检查端口占用情况
curl -s -o /dev/null -w "%{http_code}" http://localhost:5174/signlab/login
```

- **返回 200**：服务器已运行，进一步验证是否为本项目：

```bash
playwright-cli --raw eval "document.title"
# 应返回"广工大实验教学系统"，如果不是说明端口被其他项目占用
```

- **连接失败**：启动开发服务器：

```bash
pnpm dev --port 5174
# 后台运行，等待 curl 返回 200 后继续
```

- **返回 200 但标题不对**：端口被其他项目占用，杀掉后重启：

```bash
# 查找占用 5174 的进程
lsof -i :5174 2>/dev/null || netstat -ano | grep 5174
# 杀掉进程后重启
pnpm dev --port 5174
```

### 步骤 2：启动浏览器

始终使用 `--persistent --headed`：

```bash
playwright-cli open http://localhost:5174/signlab/login --persistent --headed
```

### 步骤 3：测试执行

执行 checkpoints.md 中的待验证项或用户指定的测试任务（见下方各章节）。

**遇到困难时**：先查询 [learnings.md](learnings.md) 中是否有相关经验记录。

### 步骤 4：环境清理（关闭浏览器 + 停止服务器）

**测试完成后必须执行清理**：

```bash
# 1. 关闭浏览器
playwright-cli close

# 2. 停止开发服务器（如果是由本次会话启动的）
# 找到后台运行的 dev server 进程并终止
# Windows: taskkill /F /PID <pid>
# Unix: kill <pid>
```

> **重要**：只关闭由本次测试会话启动的开发服务器。如果服务器是用户手动启动的，不要关闭。

### 步骤 5：更新检查点和经验

**每次测试会话结束时必须执行**：

1. 回顾本次测试中的发现（新流程、新陷阱、新定位模式等）
2. 在 `experiences/` 目录下创建新的经验文件，或更新现有文件
3. 在 [learnings.md](learnings.md) 的经验文件列表中注册：文件名、主题概要、日期
4. 将已验证的检查点标记为 `[x]`（在 `checkpoints.md` 中）

**经验文件组织**：
- `learnings.md`：经验索引（文件位置 + 概要），不存储详细内容
- `experiences/*.md`：按主题分文件存储详细经验

**不要将经验内容直接写在本文件中**。本文件只说明流程和规范，具体经验一律存入 `experiences/` 目录。

这确保每次测试都在前人经验基础上进行，减少重复踩坑和无效 token 消耗。

## 登录

### 教师/管理员登录

测试账号详情见 `.claude/instructions/testing/accounts.md`。

```bash
# 1. 打开登录页（如果还没打开）
playwright-cli goto http://localhost:5174/signlab/login

# 2. 获取当前页面快照，找到输入框 ref
playwright-cli snapshot

# 3. 填写并提交（ref 会变化，以实际 snapshot 为准）
playwright-cli fill <用户名ref> "admin"
playwright-cli fill <密码ref> "admin123"
playwright-cli click <登录按钮ref>

# 4. 验证：成功后跳转到 /signlab/teacher/overview/
```

### 保存/恢复 Auth 状态

```bash
# 首次登录后保存
playwright-cli state-save newlab-auth.json

# 后续会话直接加载（跳过登录）
playwright-cli open --persistent --headed
playwright-cli state-load newlab-auth.json
playwright-cli goto http://localhost:5174/signlab/teacher/overview/
```

## 导航模式

### 侧边栏操作

侧边栏菜单为可折叠结构。**必须先点击父级展开，再点击子菜单**。

典型流程：

```bash
# 1. 获取侧边栏快照
playwright-cli snapshot

# 2. 点击父级菜单（如"课程管理"）
playwright-cli click <课程管理ref>

# 3. 再次 snapshot 获取展开后的子菜单 ref
playwright-cli snapshot

# 4. 点击子菜单（如"课程列表"）
playwright-cli click <课程列表ref>
```

也可以直接用 URL 导航（更可靠，不需要处理菜单 ref）：

```bash
playwright-cli goto http://localhost:5174/signlab/teacher/courses/
```

### 教师端页面 URL

| 页面 | URL |
|------|-----|
| 概览 | `/signlab/teacher/overview/` |
| 课程列表 | `/signlab/teacher/courses/` |
| 创建课程 | `/signlab/teacher/courses/create` |
| 课程详情 | `/signlab/teacher/courses/[courseId]/detail` |
| 班级列表 | `/signlab/teacher/classes/` |
| 创建班级 | `/signlab/teacher/classes/create` |
| 导入班级 | `/signlab/teacher/classes/import` |
| 班级编辑 | `/signlab/teacher/classes/[classCode]/edit` |
| 实验列表 | `/signlab/teacher/experiments/` |
| 创建实验 | `/signlab/teacher/experiments/create` |
| 实验编辑 | `/signlab/teacher/experiments/[experimentId]/edit` |
| 班级实验详情 | `/signlab/teacher/class-experiments/[classExperimentId]/detail` |
| 题目列表 | `/signlab/teacher/topics/list` |
| 创建题目 | `/signlab/teacher/topics/create` |
| 标签管理 | `/signlab/teacher/topics/tags` |
| 视频列表 | `/signlab/teacher/videos/` |
| 上传视频 | `/signlab/teacher/videos/upload` |
| 视频详情 | `/signlab/teacher/videos/[videoId]/detail` |
| 用户列表 | `/signlab/teacher/users/` |
| 导入用户 | `/signlab/teacher/users/import` |

### 学生端页面 URL

| 页面 | URL |
|------|-----|
| 首页 | `/signlab/student/` |
| 课程详情 | `/signlab/student/courses/[courseId]/` |
| 实验详情 | `/signlab/student/experiments/[experimentId]/` |
| 签到扫码 | `/signlab/student/attendance/scan` |
| 课堂测验 | `/signlab/student/classroom-quiz/` |
| 个人信息 | `/signlab/student/profile/` |
| 成绩查询 | `/signlab/student/profile/grades/` |

## 关键操作模式

### 概览页

概览页包含：
- **顶部标签页**：今日实验、按日期筛选、按班级、按实验
- **统计卡片**：课程总数、实验总数、班级总数
- **列表区**：各实体最近条目（可点击进入详情）

切换标签页：

```bash
playwright-cli snapshot
playwright-cli click <标签ref>  # 如"按班级"tab
```

### 表格操作

表格数据为动态加载，操作前必须 snapshot 确认 ref：

```bash
playwright-cli snapshot
# 表格行可点击进入详情，先确认 ref
playwright-cli click <行ref>
```

### 表单填写

项目使用 PrimeVue 组件，部分表单控件交互方式特殊：

```bash
# 普通输入框
playwright-cli fill <ref> "文本内容"

# 下拉选择（PrimeVue Select）
playwright-cli click <select ref>
playwright-cli snapshot  # 获取下拉选项 ref
playwright-cli click <选项ref>

# 带提交的填写
playwright-cli fill <ref> "内容" --submit
```

### 数据收集步骤表单（2026-04-15 更新）

**测试数据收集步骤的误差范围配置**：

1. 导航到实验编辑页：`/signlab/teacher/experiments/[experimentId]/edit`
2. 点击"添加步骤" → 选择"数据收集"
3. 填写步骤描述、选择数据类型（关键数据/表格数据）
4. 展开"附加选项" → 找到"误差范围"输入框
5. 误差范围输入框特征：
   - `role="spinbutton"`
   - placeholder: "用于数值类答案的判分，允许的相对误差百分比"
   - 提示语："设置数值答案允许的相对误差百分比（如：10 表示±10% 的误差）"

**判分逻辑**：
- 公式：|学生答案 - 正确答案| / |正确答案| ≤ tolerance / 100
- 示例：tolerance=10，正确答案=100，则学生答案在 90~110 范围内都正确
- 特殊情况：正确答案为 0 时，要求精确匹配（避免除以 0）

## 调试技巧

### 控制台和网络

```bash
# 查看控制台消息（检查 JS 错误）
playwright-cli console

# 查看网络请求（检查 API 调用）
playwright-cli network

# 执行 JS（检查页面状态）
playwright-cli eval "document.title"
playwright-cli eval "JSON.stringify(localStorage)"
```

### 截图

```bash
# 全页截图
playwright-cli screenshot

# 元素截图
playwright-cli snapshot
playwright-cli screenshot <ref>

# 保存到指定文件
playwright-cli screenshot --filename=debug.png
```

### Tab 管理

详情页会在新 tab 打开（项目使用 TabManager）：

```bash
playwright-cli tab-list
playwright-cli tab-select <index>
playwright-cli tab-close <index>
```

## 常见测试流程

### 流程 1：验证页面渲染

```bash
playwright-cli goto http://localhost:5174/signlab/teacher/courses/
playwright-cli snapshot
# 确认：页面标题正确、表格存在、侧边栏高亮正确
```

### 流程 2：验证表单提交

```bash
playwright-cli goto http://localhost:5174/signlab/teacher/courses/create
playwright-cli snapshot
playwright-cli fill <名称ref> "测试课程"
# 填写其他必填字段...
playwright-cli click <提交按钮ref>
playwright-cli snapshot  # 确认成功提示或跳转
```

### 流程 3：验证详情页跳转

```bash
playwright-cli goto http://localhost:5174/signlab/teacher/courses/
playwright-cli snapshot
playwright-cli click <课程行ref>
playwright-cli snapshot  # 确认跳转到课程详情页
# 可能打开新 tab
playwright-cli tab-list
```

## 清理

```bash
playwright-cli close              # 关闭浏览器
playwright-cli delete-data        # （可选）清除持久化数据
```

## 经验积累

**查询经验**：遇到问题时先查询 [learnings.md](learnings.md)，其中包含经验索引和指向详细文档的链接。

**每次测试会话结束时，必须执行**：

1. 回顾本次测试中的发现（新流程、新陷阱、新定位模式等）
2. 在 `experiences/` 目录下创建新的经验文件，或更新现有文件
3. 在 [learnings.md](learnings.md) 的经验文件列表中注册：文件名、主题概要、日期

**不要将经验内容直接写在本文件中**。本文件只说明流程和规范，具体经验一律存入 `experiences/` 目录，并在 `learnings.md` 中注册索引。
3. 如果经验模式涉及页面结构或组件变化，同步更新本 SKILL.md 中的相关章节

这确保每次测试都在前人经验基础上进行，减少重复踩坑和无效 token 消耗。

## 注意事项

- **ref 会变**：每次页面内容变化后，之前的 ref 即失效，必须重新 `playwright-cli snapshot`
- **等待加载**：动态数据可能需要等待，使用 `playwright-cli snapshot` 等待页面稳定后再操作
- **侧边栏菜单**：必须先展开父级再点击子菜单，或直接用 URL 跳转（更可靠）
- **TabManager**：项目使用标签页管理系统，详情页可能在新 tab 中打开

## 固定流程与模式

具体经验已整理至 `experiences/` 目录，请在 [learnings.md](learnings.md) 中查询索引。

### 截图固定命令

```bash
# 全页截图
playwright-cli screenshot --filename=debug.png

# 元素截图（需要先 snapshot 获取 ref）
playwright-cli snapshot
playwright-cli screenshot e123 --filename=element.png
```
