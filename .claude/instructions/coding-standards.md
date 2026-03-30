# 代码规范

## 类型安全（CRITICAL）

❌ **禁止使用 `as any`、`as unknown as xxx`**
✅ 使用类型守卫、泛型、具体类型断言

## 类型定义（CRITICAL）

**核心原则：基于 API 类型派生，避免重复定义**

- ✅ 使用类型别名：`export type ClassEntity = Class`
- ✅ 使用工具类型：`export type FormData = Partial<CreateRequest>`
- ✅ 使用 `satisfies` 保留精确类型推断
- ❌ 禁止重复定义 API 已有的类型
- ❌ 禁止使用原始类型（`string`、`number`）定义字段
- ❌ 禁止擅自添加 API 中不存在的字段

**字段类型必须从 API 派生**：
```typescript
// ✅ 正确
export type CourseInfo = {
  courseId: ClassExperimentDetailResponse['courseId']
  courseName: ClassExperimentDetailResponse['courseName']
}
```

## 样式（CRITICAL）

❌ **禁止使用 `<style>` 标签**
✅ 只使用 TailwindCSS 和 PrimeVue 样式属性

## 日期时间格式化（CRITICAL）

❌ **禁止使用自定义格式化函数**（如 `formatDateTime`、`formatDate` 等）
✅ **直接在组件中使用 `dayjs` 进行日期格式化**

**原因**：
- 避免导入链冗余，简化代码
- 格式化逻辑简单，无需额外封装
- 统一使用 `dayjs` 便于维护和插件扩展

**使用示例**：
```vue
<template>
  <div>
    <span>{{ dayjs(record.createdTime).format('YYYY/MM/DD HH:mm') }}</span>
    <span>{{ dayjs(record.date).format('YYYY/MM/DD') }}</span>
    <span>{{ dayjs(record.time).format('HH:mm') }}</span>
    <span>{{ dayjs(record.deadline).fromNow() }}</span>
    <span>{{ record.endTime ? dayjs(record.endTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)
</script>
```

**常用格式**：
- `YYYY/MM/DD HH:mm` - 完整日期时间
- `YYYY/MM/DD` - 仅日期
- `HH:mm` - 仅时间
- `YYYY年M月D日` - 中文日期
- `fromNow()` - 相对时间（如 "3 小时前"）

## 工具函数和常量组织（CRITICAL）

**工具函数**：
- ✅ 放在 `utils/` 目录（formatters、validators、helpers）
- ❌ 禁止在组件内部定义

**常量**：
- ✅ 放在 `constants/` 目录（types、status、messages、config）
- ✅ 避免 Magic Number，使用有意义的常量名
- ❌ 禁止在组件内部定义

## 错误处理（CRITICAL）

❌ **禁止使用 try-catch 包裹 mutation**（全局错误处理已自动处理）
