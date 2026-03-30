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
| 开始开发前 | [commands.md](.claude/instructions/commands.md) - 常用命令与验证流程 |
| 架构设计 | [architecture.md](.claude/instructions/architecture.md) - 项目结构与学生端架构 |
| 工作流程 | [workflow.md](.claude/instructions/workflow.md) - 开发工作流与三层架构 |
| 代码规范 | [coding-standards.md](.claude/instructions/coding-standards.md) - 类型安全、样式、日期格式化 |
| Vue 组件 | [vue-conventions.md](.claude/instructions/vue-conventions.md) - defineModel、对话框、表格 |
| UI 框架 | [ui-framework.md](.claude/instructions/ui-framework.md) - PrimeVue 用法 |
| Hook 封装 | [hooks.md](.claude/instructions/hooks.md) - useQuery/useMutation 模板 |
| 路由导航 | [routing.md](.claude/instructions/routing.md) - 详情页跳转封装 |

## 测试相关

| 场景 | 文档 |
|------|------|
| 测试账号 | [testing/accounts.md](.claude/instructions/testing/accounts.md) |
| Playwright MCP | [testing/playwright-mcp.md](.claude/instructions/testing/playwright-mcp.md) |

## 关键约束（CRITICAL）

1. **禁止 `pnpm dev`** - 开发服务器在终端手动运行
2. **禁止 `as any`** - 使用类型守卫或泛型
3. **禁止 `<style>` 标签** - 只用 TailwindCSS + PrimeVue
4. **禁止自定义格式化函数** - 直接用 dayjs
5. **禁止组件直接调用 API** - 必须封装 Hook
6. **类型从 API 派生** - 避免重复定义

## 验证流程

```bash
pnpm typecheck  # 任务开始前确立错误边界
```
