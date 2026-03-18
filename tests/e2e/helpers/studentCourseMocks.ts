import type { Page, Route } from "@playwright/test";
import type {
  ApiResponsePageResponseClassExperimentDetailResponse,
  ClassExperimentDetailResponse,
} from "../../../src/core/api/generated/types.gen";

export const mockStudentClassExperiments: ClassExperimentDetailResponse[] = [
  {
    classExperimentId: 701,
    classCode: "S001",
    className: "自动化 1 班",
    courseId: "C-001",
    courseName: "模拟电路",
    experimentId: 9001,
    experimentName: "放大器实验",
    experimentLocation: "A201",
    courseTime: "1-2 节",
    startTime: "2026-03-18T08:00:00",
    endTime: "2026-03-18T09:35:00",
  },
  {
    classExperimentId: 702,
    classCode: "S001",
    className: "自动化 1 班",
    courseId: "C-001",
    courseName: "模拟电路",
    experimentId: 9002,
    experimentName: "反馈网络实验",
    experimentLocation: "A203",
    courseTime: "3-4 节",
    startTime: "2026-03-25T10:00:00",
    endTime: "2026-03-25T11:35:00",
  },
  {
    classExperimentId: 703,
    classCode: "S001",
    className: "自动化 1 班",
    courseId: "C-002",
    courseName: "数字电路",
    experimentId: 9101,
    experimentName: "计数器实验",
    experimentLocation: "B102",
    courseTime: "5-6 节",
    startTime: "2026-03-20T14:00:00",
    endTime: "2026-03-20T15:35:00",
  },
];

export const studentCourseMockResponse: ApiResponsePageResponseClassExperimentDetailResponse = {
  code: 200,
  message: "success",
  data: {
    current: 1,
    size: mockStudentClassExperiments.length,
    total: mockStudentClassExperiments.length,
    pages: 1,
    records: mockStudentClassExperiments,
  },
};

async function fulfillJson(route: Route, body: unknown) {
  await route.fulfill({
    status: 200,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(body),
  });
}

export async function mockStudentCourseApis(page: Page) {
  await page.route("**/api/student/experiments/class-experiments**", async (route) => {
    await fulfillJson(route, studentCourseMockResponse);
  });
}
