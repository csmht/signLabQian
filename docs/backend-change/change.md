优化教师端接口使用 classExperimentId 及标签验证

修改内容：
1. 教师端实验步骤查询接口改用 classExperimentId：
   - TeacherProcedureController: GET /api/teacher/procedure-submissions/class
   - TeacherStudentController: GET /api/teacher/students/{studentUsername}/experiments/procedures
   - TeacherStudentController: GET /api/teacher/students/{studentUsername}/procedures/{procedureId}
   - TeacherStudentController: GET /api/teacher/students/classes/experiments/statistics

2. 签到接口改回使用 classCode + experimentId：
   - TeacherAttendanceController: GET /api/teacher/attendance/list

3. 标签验证优化：
   - joinListToString 方法标签为空时抛出异常

影响接口（前端需要修改）：
- GET /api/teacher/procedure-submissions/class - 参数从 classCode+experimentId 改为 classExperimentId
- GET /api/teacher/students/{studentUsername}/experiments/procedures - 参数从 experimentId+classCode 改为 classExperimentId
- GET /api/teacher/students/{studentUsername}/procedures/{procedureId} - 参数 classCode 改为 classExperimentId
- GET /api/teacher/students/classes/experiments/statistics - 参数从 classCode+experimentId 改为 classExperimentId
- GET /api/teacher/attendance/list - 参数从 classExperimentId 改为 classCode+experimentId

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>

优化 TeacherAttendanceController /list 接口，使用 classExperimentId 替代 classCode+experimentId