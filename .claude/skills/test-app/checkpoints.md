# 测试检查点

累积待验证的测试检查点。使用 `/test-app` 统一执行验证。

**状态标记**：[ ] 待验证 | [x] 已通过 | [-] 已知问题

---

### 2026-04-13 签到 Tab 班级选择
- **页面**：/signlab/teacher/class-experiments/[id]/detail（签到 tab）
- **操作**：切换班级下拉，确认列表刷新
- **预期**：切换班级后显示对应班级的签到记录
- **关联文件**：src/features/teacher/class-experiment/components/attendance/AttendanceTab.vue
- **状态**：[ ] 待验证

### 2026-04-13 班级实验详情页 activeTab 参数
- **页面**：/signlab/teacher/class-experiments/[id]/detail
- **操作**：通过 URL 参数 activeTab 切换标签页
- **预期**：页面内标签页正确响应 activeTab 参数，不创建新 tab
- **关联文件**：src/pages/teacher/class-experiments/[classExperimentId]/detail.page.vue
- **状态**：[ ] 待验证

### 2026-04-15 数据收集步骤误差范围 UI
- **页面**：/signlab/teacher/experiments/[id]/edit
- **操作**：添加数据收集步骤，查看附加选项中的误差范围输入框
- **预期**：placeholder 显示"用于数值类答案的判分，允许的相对误差百分比"，提示语说明"10 表示±10% 的误差"
- **关联文件**：src/features/teacher/experiment/procedure/components/procedure-forms/ProcedureDataCollectionFormDialog.vue
- **状态**：[x] 已通过

---

### 2026-04-16 教师端编辑数据收集步骤回填
- **页面**：/signlab/teacher/experiments/[id]/edit
- **操作**：点击数据收集步骤的编辑按钮
- **预期**：填空类型回填字段名和值，表格类型回填行列头和单元格答案，误差范围回填
- **关联文件**：ProcedureDataCollectionFormDialog.vue, KeyDataForm.vue
- **状态**：[x] 已通过

### 2026-04-16 学生端关键数据采集表单渲染
- **页面**：/signlab/student/experiment-steps/[id]?stepType=2
- **操作**：进入填空类型数据采集步骤
- **预期**：字段名正确显示，输入框可填写，提交后自动评分
- **关联文件**：dataCollection.ts, DataCollectionForm.vue
- **状态**：[x] 已通过

### 2026-04-16 学生端表格数据采集表单渲染
- **页面**：/signlab/student/experiment-steps/[id]?stepType=2
- **操作**：进入表格类型数据采集步骤
- **预期**：行列头正确显示，单元格输入框可填写
- **关联文件**：dataCollection.ts, DataCollectionForm.vue
- **状态**：[x] 已通过

### 2026-04-16 学生端步骤状态流转
- **页面**：/signlab/student/experiments/[id]?courseId=xxx
- **操作**：完成第一个步骤后查看第二步
- **预期**：第一步变为"已完成"，第二步从"不可访问"变为"进行中"
- **状态**：[x] 已通过

---

<!-- 在此追加新检查点 -->
