# 关键约束（CRITICAL）

以下规则不可违反，详细说明见 [coding-standards.md](coding-standards.md)。

## 禁止项

| 约束 | 替代方案 |
|------|----------|
| 禁止 `pnpm dev` | 开发服务器在终端手动运行 |
| 禁止 `as any` | 类型守卫或泛型 |
| 禁止 `<style>` 标签 | TailwindCSS + PrimeVue |
| 禁止自定义格式化函数 | 直接用 dayjs |
| 禁止组件直接调用 API | 必须封装 Hook |
| 禁止重复定义 API 类型 | 从 API 类型派生 |

## 验证

```bash
pnpm typecheck  # 任务开始前确立错误边界
```
