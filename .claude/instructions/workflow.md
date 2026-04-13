# 工作流程规范

## 任务开始前

**最重要：每次修改代码都要检查是否符合规范**

**任务开始前必须运行 `pnpm typecheck` 确立错误边界**

只关注由本次修改引入的类型错误，忽略既有错误。

## 测试检查点（CRITICAL）

**每次新增、修改或删除功能代码时，必须记录 Playwright 测试检查点。**

检查点不需要立即执行，但必须记录到 `.claude/skills/test-app/checkpoints.md`，可累积后统一用 `/test-app` 批量验证。

**记录格式**：

```markdown
### [日期] 简短描述
- **页面**：涉及的路由路径
- **操作**：具体需要验证的交互
- **预期**：期望看到的结果
- **关联文件**：改动的源文件
```

**示例**：

```markdown
### 2026-04-13 签到 Tab 班级选择
- **页面**：/teacher/class-experiments/[id]/detail（签到 tab）
- **操作**：切换班级下拉，确认列表刷新
- **预期**：切换班级后显示对应班级的签到记录
- **关联文件**：src/features/teacher/class-experiment/components/attendance/AttendanceTab.vue
```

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
5. **记录测试检查点**
