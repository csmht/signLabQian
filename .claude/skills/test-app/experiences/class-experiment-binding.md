# ClassExperiment 绑定与学生端数据访问

**创建日期**: 2026-04-16
**适用范围**: 学生端 E2E 测试、数据准备

---

## 核心数据模型关系

学生看到课程的完整链路：

```
Course → Experiment → ClassExperiment（绑定 Course+Experiment+Class+时间窗口）→ Student（通过班级关联）
```

关键点：
- 学生端 `/api/student/experiments/class-experiments` 返回的是 ClassExperiment 记录
- 前端按 courseId 分组展示为"课程卡片"
- **没有 ClassExperiment 绑定 → 学生看不到任何课程和实验**

---

## ClassExperiment 绑定 API

### 端点
```
POST /api/teacher/class/bind-experiment
```

### 必填字段（数据库 NOT NULL）
```json
{
  "courseId": "COURSEbe6d11",
  "experimentId": "2",
  "classCodes": ["CLASS000001"],
  "courseTime": "2026-04-15 08:00-23:59",
  "startTime": "2026-04-15T08:00:00",
  "endTime": "2026-04-22T23:59:59",
  "experimentLocation": "E2E test lab",
  "userName": "admin"
}
```

### 踩坑记录
1. **`courseTime` 必填** — 数据库字段 `course_time` 无默认值，报错 `Field 'course_time' doesn't have a default value`
2. **`experimentLocation` 必填** — 数据库字段 `experiment_location` 无默认值
3. **`startTime`/`endTime` 必填** — 控制学生在什么时间范围内可以访问实验
4. **中文编码问题** — curl 发送中文 `courseTime` 时可能出现 UTF-8 编码错误，建议用 ASCII 格式如 `"2026-04-15 08:00-23:59"`

### 完整绑定流程（curl）
```bash
# 1. 登录获取 token
TOKEN=$(curl -s http://localhost:8085/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# 2. 绑定
curl -s http://localhost:8085/api/teacher/class/bind-experiment \
  -H "Content-Type: application/json; charset=UTF-8" \
  -H "Authorization: Bearer $TOKEN" \
  --data-raw '{
    "courseId":"COURSEbe6d11",
    "experimentId":"2",
    "classCodes":["CLASS000001"],
    "courseTime":"2026-04-15 08:00-23:59",
    "startTime":"2026-04-15T08:00:00",
    "endTime":"2026-04-22T23:59:59",
    "experimentLocation":"E2E test lab",
    "userName":"admin"
  }'
```

### 验证绑定成功
```bash
STU_TOKEN=$(curl -s http://localhost:8085/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"2021001","password":"syjx@1001"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

curl -s "http://localhost:8085/api/student/experiments/class-experiments" \
  -H "Authorization: Bearer $STU_TOKEN" | python3 -c "
import sys,json
data = json.load(sys.stdin)
print(f'total={data[\"data\"][\"total\"]}')
for r in data['data']['records']:
    print(f'  {r[\"experimentName\"]} ({r[\"courseName\"]})')
"
```

---

## 学生端导航路径

```
首页(/signlab/student/) → 课程卡片 → 实验卡片 → 步骤列表 → 步骤详情
```

具体 URL 链路：
1. `/signlab/student/` — 看到"我的课程"卡片列表
2. `/signlab/student/courses/[courseId]/` — 课程下的实验列表（含时间、地点）
3. `/signlab/student/experiments/[experimentId]?courseId=xxx` — 实验步骤列表
4. `/signlab/student/experiment-steps/[procedureId]?experimentId=x&courseId=x&classCode=x&stepType=2` — 数据采集表单

---

## 步骤状态流转

- **进行中**：当前步骤可访问，可填写提交
- **不可访问**：前置步骤未完成，需先完成上一步
- **已完成**：显示提交结果、得分、评语

---

## 注意事项

1. **端口不固定** — 本次测试端口是 5173 而非默认 5174，测试前必须 `curl` 检查
2. **token 短暂有效** — JWT token 会过期，每个 API 调用前最好重新登录获取
3. **学生密码** — 账号 2021001，密码 `syjx@1001`（非 123456）
