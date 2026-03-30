# 工作流程规范

## 任务开始前

**最重要：每次修改代码都要检查是否符合规范**

**任务开始前必须运行 `pnpm typecheck` 确立错误边界**

只关注由本次修改引入的类型错误，忽略既有错误。

## 功能开发工作流

**三层架构：API → Feature → Page**

```
API 层（自动生成）
  ↓
Feature 层（hooks + components + utils）
  ↓
Page 层（只做组装）
```

**开发步骤**：
1. 确认 API 已生成
2. 创建 Feature Hooks（使用 API，传入 client）
3. 创建 Feature 组件（使用 defineModel、PrimeVue、TailwindCSS）
4. 创建 Page 组件（只做组装，不写业务逻辑）
