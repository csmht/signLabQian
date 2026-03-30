# 路由导航规范

**所有通往详情页的路由跳转都必须封装成函数，放在对应 feature 的 `utils/router.ts` 中**

## 原因

- 详情页通常需要通过 query 参数传递额外数据（如名称、标签页标题等）
- 统一封装便于维护和修改
- 避免在多个组件中重复相同的跳转逻辑

## 目录结构

```
src/features/teacher/
├── course/
│   └── utils/
│       └── router.ts    # navigateToCourseDetail, navigateToCourseCreate
├── class/
│   └── utils/
│       └── router.ts    # navigateToClassEdit, navigateToClassCreate
├── experiment/
│   └── utils/
│       └── router.ts    # navigateToExperimentEdit, navigateToExperimentCreate
└── class-experiment/
    └── utils/
        └── router.ts    # navigateToClassExperimentDetail
```

## 函数命名规范

- 格式：`navigateTo<Entity><Action>`，如 `navigateToCourseDetail`
- 第一个参数：`router: Router`
- 第二个参数：业务数据对象（如 `course: CourseResponse`）

## 实现示例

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

## 使用示例

```typescript
// src/pages/teacher/overview/index.page.vue
import { navigateToCourseDetail } from '@/features/teacher/course'

const router = useRouter()
const handleViewCourse = (course: CourseResponse) => {
  navigateToCourseDetail(router, course)
}
```

## query 参数规范

- `tabbarName`：标签页标题（用于 Tab 管理器）
- 实体名称字段（如 `courseName`、`experimentName`、`className`）
- 实体 ID 字段（如 `courseId`、`experimentId`）
