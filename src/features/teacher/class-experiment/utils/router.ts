/**
 * 班级实验管理路由跳转工具
 */

import type { Router } from "vue-router";
import type { ClassExperimentDetailResponse } from "@/core/api/generated";
// <Tab value="attendance">签到管理</Tab>
// <Tab value="grading">学生批改</Tab>
// <Tab value="procedures">步骤列表</Tab>
// <Tab value="extensions">延长记录</Tab>
// <Tab value="statistics">步骤统计</Tab>
// <Tab value="quiz">课堂小测</Tab>
/**
 * 跳转到班级实验详情页面
 */
export function navigateToClassExperimentDetail(
  router: Router,
  experiment: ClassExperimentDetailResponse,
  activeTab?: "attendance" | "grading" | "procedures" | "extensions" | "statistics" | "quiz", // 可选参数，默认打开签到管理标签页
) {
  const {
    classCode,
    classExperimentId,
    experimentId,
    className,
    courseName,
    experimentName,
    courseId,
  } = experiment;

  if (!classCode || !classExperimentId) return;

  router.push({
    path: `/teacher/classes/${classCode}/experiments/${classExperimentId}/detail`,
    query: {
      tabbarName: `${experimentName}:${className}` || "班级实验详情",
      experimentId: experimentId?.toString(),
      courseId: courseId || "",
      className: className || "",
      courseName: courseName || "",
      experimentName: experimentName || "",
      activeTab, // 默认打开签到管理标签页
    },
  });
}
