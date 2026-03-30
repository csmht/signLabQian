# Vue 组件规范

## 双向绑定（CRITICAL）

使用 `defineModel()` 而非 `props/emit` 模式

```typescript
// ✅ 正确
const visible = defineModel<boolean>()

// ❌ 错误
interface Props { modelValue: boolean }
const props = defineProps<Props>()
const emit = defineEmits()
```

## 对话框状态管理

- ✅ 状态封装在组件内部，使用 `defineExpose` 暴露 `open()` 方法
- ❌ 禁止在父组件管理对话框状态

## 组件数据获取

- ✅ 组件内部调用 hook，利用 Vue Query 缓存
- ✅ Props 只用于配置参数，Emits 只用于事件通知
- ❌ 禁止通过 props 传递数据

## 表格组件设计

- ✅ 表格内部调用查询和 mutation hook
- ✅ 通过 slot 传递 header
- ❌ 禁止通过 props 传递数据
