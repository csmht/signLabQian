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

---

<!-- 在此追加新检查点 -->
