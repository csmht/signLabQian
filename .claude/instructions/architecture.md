# 架构配置

## 项目结构

```
src/
├── pages/           # 页面组件（自动生成路由）
├── components/      # 可复用组件
├── features/        # 功能模块（hooks + components + utils）
├── core/            # 核心配置（API、工具函数）
├── router.ts        # 路由配置
├── main.ts          # 应用入口
└── App.vue          # 根组件
```

## 路由系统

- 路由生成：`src/pages/index.vue` → `/`，`src/pages/users/[id].vue` → `/users/:id`
- 类型安全导航：`import { routes } from 'vue-router/auto-routes'`

## 核心配置

- **vite.config.ts**：插件顺序 VueRouter → vue → OpenAPI
- **tsconfig.app.json**：必须包含 `"./typed-router.d.ts"`，`moduleResolution: "Bundler"`

## 学生端架构

**以课程为中心的层级式导航**

```
课程列表 (/student/index) → 课程详情 (/student/courses/[courseId]) → 实验详情 (/student/courses/[courseId]/experiments/[expId])
```

**实验详情页功能聚合**：签到 + 实验步骤 + 提交（使用 Tabs）

**展示规范**：展示名称字段（`courseName`、`experimentName`）而非 ID
