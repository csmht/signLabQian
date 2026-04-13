# CLAUDE.md

本文件为项目指南索引。AI 按需加载详细文档。

## 项目元信息

- **技术栈**：Vue 3 + TypeScript + Vite + PrimeVue + TailwindCSS
- **包管理**：pnpm
- **路由**：unplugin-vue-router（文件路由）
- **API 类型**：vite-plugin-openapi-ts（自动生成）

## 快速参考

| 场景 | 文档 |
|------|------|
| 常用命令与验证流程 | [commands.md](.claude/instructions/commands.md) |
| 项目结构与学生端架构 | [architecture.md](.claude/instructions/architecture.md) |
| 开发工作流与三层架构 | [workflow.md](.claude/instructions/workflow.md) |
| 类型安全、样式、日期格式化 | [coding-standards.md](.claude/instructions/coding-standards.md) |
| defineModel、对话框、表格 | [vue-conventions.md](.claude/instructions/vue-conventions.md) |
| PrimeVue 用法 | [ui-framework.md](.claude/instructions/ui-framework.md) |
| useQuery/useMutation 模板 | [hooks.md](.claude/instructions/hooks.md) |
| 详情页跳转封装 | [routing.md](.claude/instructions/routing.md) |
| 关键约束清单（CRITICAL） | [constraints.md](.claude/instructions/constraints.md) |
| 测试账号 | [testing/accounts.md](.claude/instructions/testing/accounts.md) |
| Playwright MCP | [testing/playwright-mcp.md](.claude/instructions/testing/playwright-mcp.md) |

## Claude Code 自动化

| 类型 | 名称 | 说明 |
|------|------|------|
| Skill | [test-app](.claude/skills/test-app/SKILL.md) | 使用 playwright-cli 测试应用（含检查点累积） |
| Checkpoints | [checkpoints.md](.claude/skills/test-app/checkpoints.md) | 待验证测试检查点（每次代码变更时追加） |
| Skill | [new-feature](.claude/skills/new-feature/SKILL.md) | 脚手架新功能模块（page + feature + hook） |
| Skill | [gen-api](.claude/skills/gen-api/SKILL.md) | 运行 API 生成并展示变更摘要 |
| Agent | [vue-convention-checker](.claude/agents/vue-convention-checker.md) | 检查代码是否遵循项目规范 |
| Agent | [playwright-test-expert](.claude/agents/playwright-test-expert.md) | Playwright 浏览器测试与调试 |
| Hook | PreToolUse: Edit/Write | 禁止修改 .env 文件 |
| Hook | PostToolUse: Edit/Write | 编辑 .vue/.ts 后自动 typecheck |
