import { expect, test } from "@playwright/test";
import { seedStudentAuth } from "./helpers/auth";
import { mockStudentCourseApis } from "./helpers/studentCourseMocks";

test.describe("学生课程页 mock API", () => {
  test.beforeEach(async ({ page }) => {
    await seedStudentAuth(page);
    await mockStudentCourseApis(page);
    await page.goto("./");
    await page.waitForURL("**/student");
  });

  test("按课程聚合班级实验并展示课程数量", async ({ page }) => {
    await expect(page.getByText("我的课程")).toBeVisible();

    const courseItems = page.getByTestId("student-course-item");
    await expect(courseItems).toHaveCount(2);

    const courseList = page.getByTestId("student-course-list");
    await expect(courseList).toContainText("模拟电路");
    await expect(courseList).toContainText("数字电路");
    await expect(courseList).toContainText("2 个实验");
    await expect(courseList).toContainText("1 个实验");
  });

  test("点击课程后进入课程详情，并展示该课程的实验列表", async ({ page }) => {
    await page.getByTestId("student-course-item").filter({ hasText: "模拟电路" }).click();

    await page.waitForURL("**/student/courses/C-001");
    await expect(page.getByText("模拟电路")).toBeVisible();

    const experimentItems = page.getByTestId("student-course-experiment-item");
    await expect(experimentItems).toHaveCount(2);

    const experimentList = page.getByTestId("student-course-experiment-list");
    await expect(experimentList).toContainText("放大器实验");
    await expect(experimentList).toContainText("反馈网络实验");
    await expect(experimentList).not.toContainText("计数器实验");
  });
});
