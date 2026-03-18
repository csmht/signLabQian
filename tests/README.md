# E2E 测试拆分

仓库里的 e2e 测试分成两层：

- `tests/api`：真实后端 API 合约测试，直接请求后端，适合定位接口、权限、数据结构问题。
- `tests/api-interactions`：真实后端 API 交互测试，验证教师接口和学生接口之间的状态联动是否符合预期。
- `tests/e2e`：Playwright 页面测试，统一 mock 掉页面依赖的 API，适合定位前端路由、状态管理、渲染和交互问题。

## 运行方式

```bash
pnpm test:e2e:api
pnpm test:e2e:interaction
pnpm test:e2e:mock
pnpm test:e2e
```

## API 测试环境变量

真实 API 测试需要教师账号：

```bash
E2E_TEACHER_USERNAME=teacher001
E2E_TEACHER_PASSWORD=your-password
E2E_STUDENT_USERNAME=2021001
E2E_STUDENT_PASSWORD=your-password
```

如果没有设置对应变量：

- `tests/api` 中依赖教师或学生账号的用例会自动跳过。
- `tests/api-interactions` 中依赖教师和学生同时在线的交互用例会自动跳过。

## 当前覆盖

- 教师概览页相关真实 API：登录、课程概览、实验概览、班级概览、班级实验概览。
- 学生课程相关真实 API：登录、班级实验列表、课程聚合、实验详情、考勤统计与记录。
- 教师/学生交互：教师修改签到状态后，学生签到统计同步变化，并在测试结束后恢复原状态。
- 教师概览页前端 mock：认证注入、概览预览数量截断、今日实验卡片渲染。
- 学生课程页前端 mock：课程聚合、课程详情路由跳转、实验列表渲染。
