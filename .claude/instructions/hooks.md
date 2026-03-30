# Hook 封装规范

## 基本原则

- ❌ **禁止组件直接调用 API**
- ✅ 所有 API 调用封装在 hook 中（查询用 `useQuery`，变更用 `useMutation`）
- ✅ 必须传入自定义 client（从 `@/core/api/config` 导入）
- ✅ Query 必须添加 `select` 字段提取数据
- ✅ queryKey 必须使用响应式数据（`Ref`、`computed`）
- ✅ 调用 Hook 时直接传递 ref，不要使用 `.value`
- ✅ Hook 内部定义页面级状态（filters、current、size）
- ✅ 数据解析、校验在 hook 的 `onSuccess` 中处理

## Hook 模板

```typescript
import { postApiTeacherClassQuery } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"

export function useQueryClass() {
  return useQuery({
    queryKey: ['class'],
    queryFn: () => postApiTeacherClassQuery({
      body: { pageable: false },
      client,  // ✅ 必须传入
    }),
    select: (res) => res.data?.data,  // ✅ 提取数据
  })
}
```
