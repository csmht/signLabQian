# 测试经验积累

本文件记录测试过程中积累的经验，避免重复踩坑。每次测试会话结束后按分类追加。

## 环境与启动

### 2026-04-13: 端口冲突与项目验证
- **问题**：5173 端口被其他项目（CRM 系统）占用，访问 `/signlab/login` 显示 404 和 base URL 不匹配提示
- **解决**：使用 `pnpm dev --port 5174`，测试 URL 改为 `http://localhost:5174/signlab/`
- **教训**：启动前必须 `curl` 检查端口，且通过 `document.title` 验证运行的是本项目（"广工大实验教学系统"）
- **清理**：测试完成后必须关闭由本次会话启动的 dev server，避免残留进程

### 2026-04-13: 有头浏览器参数
- **用法**：`playwright-cli open <url> --persistent --headed`
- `--persistent`：状态持久化，auth 数据跨会话保留
- `--headed`：显示浏览器窗口，方便观察

## 登录

### 2026-04-13: 登录流程已验证
- 登录页 URL：`http://localhost:5174/signlab/login`
- 页面标题：广工大实验教学系统
- 输入框和按钮 ref 不固定，每次需要 snapshot 获取
- 登录成功后自动跳转到 `/signlab/teacher/overview/`
- Auth 状态保存：`playwright-cli state-save newlab-auth.json`

## 导航

### 2026-04-13: 侧边栏菜单交互
- 侧边栏为可折叠结构，父级菜单需要先点击展开
- 展开后子菜单的 ref 才会出现在 snapshot 中
- **更可靠的方式**：直接用 `playwright-cli goto <URL>` 跳转，避免依赖 snapshot ref

### 2026-04-13: 概览页结构
- 顶部 tabs：今日实验（默认选中）、按日期筛选、按班级、按实验
- 三个统计卡片：课程总数、实验总数、班级总数
- 每个卡片下展示最近 5 条记录，点击可跳转详情

## 表单与组件

<!-- 在此追加表单相关的经验 -->

## 常见陷阱

<!-- 在此追加踩坑经验 -->

## 性能优化

<!-- 在此追加减少 token 消耗的经验 -->
