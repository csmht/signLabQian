---
name: new-feature
description: >
  脚手架新功能模块。当用户需要创建新功能时触发（如 "创建新功能"、"new feature"、"添加XX模块"）。
  遵循项目三层架构（API → Feature → Page），自动生成 page、feature hooks、feature components 文件。
  用法：/new-feature <domain>/<feature-name>
  示例：/new-feature teacher/lesson, /new-feature student/grades
disable-model-invocation: true
---

# 新功能脚手架

根据指定的功能路径，按照项目三层架构生成模块文件。

## 输入参数

用户通过 `/new-feature <domain>/<feature-name>` 提供参数：

- **domain**: `teacher` 或 `student`
- **feature-name**: 功能名称，kebab-case（如 `class-experiment`）

如果参数缺失，询问用户提供 domain 和 feature-name。

## 生成步骤

### 1. 确认 API 是否已生成

运行 `pnpm gen` 检查 OpenAPI 类型是否最新。查看 `src/core/api/generated/` 中是否有对应的 API 函数。

### 2. 创建 Feature Hooks

文件路径：`src/features/<domain>/<feature-name>/hooks.ts`

```typescript
import { postApiTeacherXxxQuery } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"
import { ref } from "vue"

export function useQueryXxx() {
  return useQuery({
    queryKey: ['xxx'],
    queryFn: () => postApiTeacherXxxQuery({
      body: { pageable: false },
      client,
    }),
    select: (res) => res.data?.data,
  })
}
```

遵循 `.claude/instructions/hooks.md` 中的规范：
- 必须传入 `client`
- Query 必须添加 `select` 字段
- queryKey 使用响应式数据

### 3. 创建 Feature Components

文件路径：`src/features/<domain>/<feature-name>/components/`

根据功能需要创建组件，遵循 `.claude/instructions/vue-conventions.md`：
- 使用 `defineModel()` 而非 props/emit
- 对话框使用 `defineExpose` 暴露 `open()`
- 禁止 `<style>` 标签，只用 TailwindCSS
- 组件内部调用 hook，不通过 props 传递数据

### 4. 创建 Page 组件

文件路径：`src/pages/<domain>/<feature-name>/index.page.vue` 或带参数路由 `[id].page.vue`

Page 只做组装，不写业务逻辑：

```vue
<template>
  <div class="p-4">
    <XxxComponent />
  </div>
</template>

<script setup lang="ts">
import { XxxComponent } from '@/features/<domain>/<feature-name>/components'
</script>
```

### 5. 添加路由导航函数（如需要详情页）

在 `src/features/<domain>/shared/utils/router.ts` 中添加 navigate 函数，遵循 `.claude/instructions/routing.md`：
- 格式：`navigateTo<Entity><Action>`
- 第一个参数为 `router: Router`
- 通过 query 传递名称字段

### 6. 运行 typecheck

生成完毕后运行 `pnpm typecheck` 确认无类型错误。

## 检查清单

- [ ] API 函数存在于 `src/core/api/generated/`
- [ ] Hook 遵循 hooks.md 规范（client、select、queryKey）
- [ ] 组件遵循 vue-conventions.md（defineModel、无 style 标签）
- [ ] Page 只做组装
- [ ] 详情页路由跳转使用 shared/utils/router.ts
- [ ] typecheck 通过
