import type { Page, Route } from "@playwright/test";
import type {
  ApiResponseListExperimentResponse,
  ApiResponsePageResponseClassExperimentDetailResponse,
  ApiResponsePageResponseClassResponse,
  ApiResponsePageResponseCourseResponse,
  ClassExperimentDetailResponse,
  ClassResponse,
  CourseResponse,
  ExperimentResponse,
} from "../../../src/core/api/generated/types.gen";

const today = new Date().toISOString().split("T")[0] ?? "2026-03-18";
const tomorrowDate = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .split("T")[0] ?? "2026-03-19";

export const mockCourses: CourseResponse[] = [
  { id: 1, courseId: "C-001", courseName: "模拟电路", teacherUsername: "teacher001" },
  { id: 2, courseId: "C-002", courseName: "数字电路", teacherUsername: "teacher001" },
  { id: 3, courseId: "C-003", courseName: "单片机原理", teacherUsername: "teacher001" },
  { id: 4, courseId: "C-004", courseName: "自动控制", teacherUsername: "teacher001" },
  { id: 5, courseId: "C-005", courseName: "信号与系统", teacherUsername: "teacher001" },
  { id: 6, courseId: "C-006", courseName: "嵌入式系统", teacherUsername: "teacher001" },
  { id: 7, courseId: "C-007", courseName: "传感器技术", teacherUsername: "teacher001" },
];

export const mockExperiments: ExperimentResponse[] = [
  { id: 101, courseId: "C-001", courseName: "模拟电路", experimentName: "放大器特性实验" },
  { id: 102, courseId: "C-002", courseName: "数字电路", experimentName: "时序逻辑实验" },
  { id: 103, courseId: "C-003", courseName: "单片机原理", experimentName: "IO 控制实验" },
  { id: 104, courseId: "C-004", courseName: "自动控制", experimentName: "PID 参数整定" },
  { id: 105, courseId: "C-005", courseName: "信号与系统", experimentName: "傅里叶分析实验" },
  { id: 106, courseId: "C-006", courseName: "嵌入式系统", experimentName: "中断处理实验" },
];

export const mockClasses: ClassResponse[] = [
  { classCode: "T001", className: "自动化 1 班", studentCount: 32 },
  { classCode: "T002", className: "自动化 2 班", studentCount: 31 },
  { classCode: "T003", className: "电气 1 班", studentCount: 34 },
  { classCode: "T004", className: "电气 2 班", studentCount: 33 },
  { classCode: "T005", className: "电子 1 班", studentCount: 30 },
  { classCode: "T006", className: "电子 2 班", studentCount: 29 },
];

export const mockClassExperiments: ClassExperimentDetailResponse[] = [
  {
    classExperimentId: 501,
    classCode: "T001",
    className: "自动化 1 班",
    experimentId: 101,
    experimentName: "放大器特性实验",
    courseName: "模拟电路",
    teacherName: "张老师",
    experimentLocation: "实验楼 A201",
    courseTime: "1-2 节",
    startTime: `${today}T08:00:00`,
  },
  {
    classExperimentId: 502,
    classCode: "T002",
    className: "自动化 2 班",
    experimentId: 102,
    experimentName: "时序逻辑实验",
    courseName: "数字电路",
    teacherName: "张老师",
    experimentLocation: "实验楼 B302",
    courseTime: "3-4 节",
    startTime: `${tomorrowDate}T10:00:00`,
  },
];

export const teacherOverviewMockResponses: {
  courses: ApiResponsePageResponseCourseResponse;
  experiments: ApiResponseListExperimentResponse;
  classes: ApiResponsePageResponseClassResponse;
  classExperiments: ApiResponsePageResponseClassExperimentDetailResponse;
} = {
  courses: {
    code: 200,
    message: "success",
    data: {
      current: 1,
      size: mockCourses.length,
      total: mockCourses.length,
      pages: 1,
      records: mockCourses,
    },
  },
  experiments: {
    code: 200,
    message: "success",
    data: mockExperiments,
  },
  classes: {
    code: 200,
    message: "success",
    data: {
      current: 1,
      size: mockClasses.length,
      total: mockClasses.length,
      pages: 1,
      records: mockClasses,
    },
  },
  classExperiments: {
    code: 200,
    message: "success",
    data: {
      current: 1,
      size: mockClassExperiments.length,
      total: mockClassExperiments.length,
      pages: 1,
      records: mockClassExperiments,
    },
  },
};

async function fulfillJson(route: Route, body: unknown) {
  await route.fulfill({
    status: 200,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(body),
  });
}

export async function mockTeacherOverviewApis(page: Page) {
  await page.route("**/api/teacher/courses/query", async (route) => {
    await fulfillJson(route, teacherOverviewMockResponses.courses);
  });

  await page.route("**/api/teacher/experiments", async (route) => {
    await fulfillJson(route, teacherOverviewMockResponses.experiments);
  });

  await page.route("**/api/teacher/class/query", async (route) => {
    await fulfillJson(route, teacherOverviewMockResponses.classes);
  });

  await page.route("**/api/teacher/experiments/class-experiments**", async (route) => {
    await fulfillJson(route, teacherOverviewMockResponses.classExperiments);
  });
}
