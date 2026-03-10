# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 教师端 | admin | admin123 |
| 学生端 | 2021001 | syjx@1001 |

**Playwright MCP 测试流程**：
- 使用无头模式（headless）避免多实例冲突
- 每次测试需要重新登录（无头浏览器不保留登录状态）

## Playwright MCP 配置

### 安装

```bash
pnpm add -D @playwright/mcp
pnpm exec playwright install chromium
```

### 配置

MCP 服务器配置在 `mcp.json`：

```json
{
  "mcpServers": {
    "playwright": {
      "command": "pnpm",
      "args": ["exec", "playwright-mcp"],
      "env": {
        "PLAYWRIGHT_BROWSERS_PATH": "./.playwright-mcp/browser"
      }
    }
  }
}
```

### 可用工具

- `browser_navigate` - 导航到指定 URL
- `browser_snapshot` - 获取页面快照
- `browser_click` - 点击元素
- `browser_type` - 输入文本
- `browser_fill_form` - 填充表单
- `browser_take_screenshot` - 截图
- `browser_console_messages` - 获取控制台消息
- `browser_network_requests` - 获取网络请求
- `browser_evaluate` - 执行 JavaScript
- `browser_wait_for` - 等待条件
- `browser_press_key` - 按键操作
- `browser_resize` - 调整窗口大小

### 权限配置

在 `.claude/settings.local.json` 中添加 MCP 工具权限：

```json
{
  "permissions": {
    "allow": [
      "mcp__playwright__browser_navigate",
      "mcp__playwright__browser_snapshot",
      "mcp__playwright__browser_click",
      "mcp__playwright__browser_type",
      "mcp__playwright__browser_fill_form",
      "mcp__playwright__browser_take_screenshot",
      "mcp__playwright__browser_console_messages",
      "mcp__playwright__browser_network_requests",
      "mcp__playwright__browser_evaluate",
      "mcp__playwright__browser_wait_for",
      "mcp__playwright__browser_press_key",
      "mcp__playwright__browser_resize"
    ]
  }
}
```

## 项目概述

Vue 3 + TypeScript + Vite 前端项目，使用 pnpm 包管理。

核心特性：
- **文件路由自动生成**：unplugin-vue-router
- **OpenAPI 类型生成**：vite-plugin-openapi-ts
- **完整类型安全**

## 常用命令

```bash
pnpm install      # 安装依赖
pnpm build        # 构建生产版本
pnpm preview      # 预览生产构建
pnpm typecheck    # 类型检查
```

⚠️ **禁止使用 `pnpm dev`**
- 开发服务器会后台运行，无法通过 CLI 管理
- 如需开发，请在终端直接运行 `pnpm dev`（不通过 Claude Code）
- 验证代码使用 `pnpm typecheck` 或 `pnpm build`

**修改项目后的验证流程（CRITICAL）**：

1. 评估可能影响的模块
2. 使用 Playwright MCP 验证功能是否正常
3. 出现 bug 时，使用 Playwright MCP 复现并调试
4. 找出病因修复，并再次验证

## 工作流程规范（CRITICAL）

**最重要：每次修改代码都要检查是否符合规范**

**任务开始前必须运行 `pnpm typecheck` 确立错误边界**

只关注由本次修改引入的类���错误，忽略既有错误。

## 架构配置

### 项目结构

```
src/
├── pages/           # 页面组件（自动生成路由）
├── components/      # 可复用组件
├── router.ts        # 路由配置
├── main.ts          # 应用入口
└── App.vue          # 根组件
```

### 路由系统

- 路由生成：`src/pages/index.vue` → `/`，`src/pages/users/[id].vue` → `/users/:id`
- 类型安全导航：`import { routes } from 'vue-router/auto-routes'`

### 核心配置

- **vite.config.ts**：插件顺序 VueRouter → vue → OpenAPI
- **tsconfig.app.json**：必须包含 `"./typed-router.d.ts"`，`moduleResolution: "Bundler"`

## 学生端架构设计（CRITICAL）

**以课程为中心的层级式导航**

```
课程列表 (/student/index) → 课程详情 (/student/courses/[courseId]) → 实验详情 (/student/courses/[courseId]/experiments/[expId])
```

**实验详情页功能聚合**：签到 + 实验步骤 + 提交（使用 Tabs）

**展示规范**：展示名称字段（`courseName`、`experimentName`）而非 ID

## 代码规范

### 类型安全（CRITICAL）

❌ **禁止使用 `as any`、`as unknown as xxx`**
✅ 使用类型守卫、泛型、具体类型断言

### 类型定义（CRITICAL）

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

### UI 框架

- 使用 **PrimeVue**（已从 Element Plus 迁移）
- 图标使用 PrimeIcons：`<i class="pi pi-home" />`
- Toast：组件内 `useToast()`，组件外 `import { toast } from '@/core/utils/toast'`

**表单控件**：
- ✅ 选择场景使用 `Select`（绑定值）
- ⚠️ `Dropdown` 仅用于操作菜单（不绑定值）

**Tabs 组件**：
- ✅ 使用 `Tabs` + `TabList` + `Tab` + `TabPanels` + `TabPanel`
- ❌ 禁止使用已弃用的 `TabView`

### 样式（CRITICAL）

❌ **禁止使用 `<style>` 标签**
✅ 只使用 TailwindCSS 和 PrimeVue 样式属性

### 日期时间格式化（CRITICAL）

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
    <!-- 完整日期时间 -->
    <span>{{ dayjs(record.createdTime).format('YYYY/MM/DD HH:mm') }}</span>

    <!-- 仅日期 -->
    <span>{{ dayjs(record.date).format('YYYY/MM/DD') }}</span>

    <!-- 仅时间 -->
    <span>{{ dayjs(record.time).format('HH:mm') }}</span>

    <!-- 相对时间 -->
    <span>{{ dayjs(record.deadline).fromNow() }}</span>

    <!-- 空值处理 -->
    <span>{{ record.endTime ? dayjs(record.endTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn' // 可选：中文 locale

// 可选：使用相对时间插件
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

### Vue 组件（CRITICAL）

**双向绑定使用 `defineModel()`**
```typescript
// ✅ 正确
const visible = defineModel<boolean>()

// ❌ 错误：不要这样写
interface Props { modelValue: boolean }
const props = defineProps<Props>()
const emit = defineEmits()
```

**对话框状态管理**
- ✅ 状态封装在组件内部，使用 `defineExpose` 暴露 `open()` 方法
- ❌ 禁止在父组件管理对话框状态

**组件数据获取**
- ✅ 组件内部调用 hook，利用 Vue Query 缓存
- ✅ Props 只用于配置参数，Emits 只用于事件通知
- ❌ 禁止通过 props 传递数据

### 表格组件设计（CRITICAL）

- ✅ 表格内部调用查询和 mutation hook
- ✅ 通过 slot 传递 header
- ❌ 禁止通过 props 传递数据

### 工具函数和常量组织（CRITICAL）

**工具函数**：
- ✅ 放在 `utils/` 目录（formatters、validators、helpers）
- ❌ 禁止在组件内部定义

**常量**：
- ✅ 放在 `constants/` 目录（types、status、messages、config）
- ✅ 避免 Magic Number，使用有意义的常量名
- ❌ 禁止在组件内部定义

### Hook 封装（CRITICAL）

- ❌ **禁止组件直接调用 API**
- ✅ 所有 API 调用封装在 hook 中（查询用 `useQuery`，变更用 `useMutation`）
- ✅ 必须传入自定义 client（从 `@/core/api/config` 导入）
- ✅ Query 必须添加 `select` 字段提取数据
- ✅ queryKey 必须使用响应式数据（`Ref`、`computed`）
- ✅ 调用 Hook 时直接传递 ref，不要使用 `.value`
- ✅ Hook 内部定义页面级状态（filters、current、size）
- ✅ 数据解析、校验在 hook 的 `onSuccess` 中处理

**Hook 模板**：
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

### 错误处理（CRITICAL）

❌ **禁止使用 try-catch 包裹 mutation**（全局错误处理已自动处理）

### 功能开发工作流（CRITICAL）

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

### 路由导航规范（CRITICAL）

**所有通往详情页的路由跳转都必须封装成函数，放在对应 feature 的 `utils/router.ts` 中**

**原因**：
- 详情页通常需要通过 query 参数传递额外数据（如名称、标签页标题等）
- 统一封装便于维护和修改
- 避免在多个组件中重复相同的跳转逻辑

**目录结构**：
```
src/features/teacher/
├── course/
│   └── utils/
│       └── router.ts    # navigateToCourseDetail, navigateToCourseCreate
├── class/
│   └── utils/
│       └── router.ts    # navigateToClassEdit, navigateToClassCreate, ...
├── experiment/
│   └── utils/
│       └── router.ts    # navigateToExperimentEdit, navigateToExperimentCreate
└── class-experiment/
    └── utils/
        └── router.ts    # navigateToClassExperimentDetail
```

**函数命名规范**：
- `navigateTo<Entity><Action>` 格式，如 `navigateToCourseDetail`
- 第一个参数必须是 `router: Router`
- 第二个参数为业务数据对象（如 `course: CourseResponse`）

**实现示例**：
```typescript
// src/features/teacher/course/utils/router.ts
import type { Router } from 'vue-router'
import type { CourseResponse } from '@/core/api/generated'

export function navigateToCourseDetail(
  router: Router,
  course: CourseResponse,
) {
  if (!course.courseId) return

  router.push({
    path: `/teacher/courses/${course.courseId}/detail`,
    query: {
      tabbarName: course.courseName || '课程详情',
      courseName: course.courseName || '',
      courseId: course.id?.toString(),
    },
  })
}
```

**使用示例**：
```typescript
// src/pages/teacher/overview/index.page.vue
import { navigateToCourseDetail } from '@/features/teacher/course'

const router = useRouter()
const handleViewCourse = (course: CourseResponse) => {
  navigateToCourseDetail(router, course)
}
```

**query 参数规范**：
- `tabbarName`：标签页标题（用于 Tab 管理器）
- 实体名称字段（如 `courseName`、`experimentName`、`className`）
- 实体 ID 字段（如 `courseId`、`experimentId`）
