# UI 框架规范

使用 **PrimeVue**（已从 Element Plus 迁移）

## 基础用法

- 图标使用 PrimeIcons：`<i class="pi pi-home" />`
- Toast：组件内 `useToast()`，组件外 `import { toast } from '@/core/utils/toast'`

## 表单控件

- ✅ 选择场景使用 `Select`（绑定值）
- ⚠️ `Dropdown` 仅用于操作菜单（不绑定值）

## Tabs 组件

- ✅ 使用 `Tabs` + `TabList` + `Tab` + `TabPanels` + `TabPanel`
- ❌ 禁止使用已弃用的 `TabView`
