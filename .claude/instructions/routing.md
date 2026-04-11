# 路由导航规范

**所有路由跳转都必须通过统一抽象层 `@/features/teacher/shared` 中的 navigate 函数，禁止在组件中直接使用 `router.push()` 进行页面跳转。**

## 原因

- 详情页通常需要通过 query 参数传递额外数据（如名称、标签页标题等）
- 统一封装便于维护和修改
- 避免在多个组件中重复相同的跳转逻辑
- 路由路径变更时只需修改一处

## 抽象层位置

```
src/features/teacher/shared/utils/
├── router.ts    # 所有 navigate 函数定义
└── index.ts     # 统一导出
```

## 使用方式

```typescript
// 从 shared 统一导入
import { navigateToCourseDetail, navigateToClassExperimentDetail } from '@/features/teacher/shared'

const router = useRouter()

// 简单页面跳转
navigateToCourseList(router)

// 带参数的详情页跳转
navigateToCourseDetail(router, course)

// 复杂参数跳转
navigateToClassExperimentDetail(router, {
  classCode: 'CS101',
  classExperimentId: 42,
  experimentId: 7,
  courseId: 'course-1',
  courseName: '高等数学',
  className: '计算机1班',
  experimentName: '微积分实验',
  activeTab: 'grading',
})
```

## 函数命名规范

- 格式：`navigateTo<Entity><Action>`
- 简单页面：`navigateToClassList(router)`、`navigateToExperimentCreate(router)`
- 详情页：`navigateToCourseDetail(router, data)`，第二个参数为业务数据对象
- 第一个参数始终为 `router: Router`

## query 参数规范

- `tabbarName`：标签页标题（用于 Tab 管理器）
- 实体名称字段（如 `courseName`、`experimentName`、`className`）
- 实体 ID 字段（如 `courseId`、`experimentId`）
- `classCode`：班级编码（班级实验详情页通过 query 传递）

## 注意事项

- 新增路由跳转时，必须在 `shared/utils/router.ts` 中添加对应的 navigate 函数
- 不要在组件中直接拼接路由路径，一律使用 navigate 函数
