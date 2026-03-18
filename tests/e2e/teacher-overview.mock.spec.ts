import { expect, test } from "@playwright/test";
import { seedTeacherAuth } from "./helpers/auth";
import { mockTeacherOverviewApis } from "./helpers/teacherOverviewMocks";

test.describe("教师概览页 mock API", () => {
  test.beforeEach(async ({ page }) => {
    await seedTeacherAuth(page);
    await mockTeacherOverviewApis(page);
    await page.goto("./");
    await page.waitForURL("**/teacher/overview/**");
  });

  test("展示 mock 统计数据，并只渲染前 5 条预览", async ({ page }) => {
    await expect(page.getByText("课程总数")).toBeVisible();
    await expect(page.getByText("实验总数")).toBeVisible();
    await expect(page.getByText("班级总数")).toBeVisible();

    await expect(page.getByTestId("course-total")).toHaveText("7");
    await expect(page.getByTestId("experiment-total")).toHaveText("6");
    await expect(page.getByTestId("class-total")).toHaveText("6");

    const coursePreviewItems = page.getByTestId("course-preview-item");
    await expect(coursePreviewItems).toHaveCount(5);
    await expect(page.getByTestId("course-preview-list")).toContainText("模拟电路");
    await expect(page.getByTestId("course-preview-list")).toContainText("信号与系统");
    await expect(page.getByTestId("course-preview-list")).not.toContainText("传感器技术");

    const experimentPreviewItems = page.getByTestId("experiment-preview-item");
    await expect(experimentPreviewItems).toHaveCount(5);
    await expect(page.getByTestId("experiment-preview-list")).toContainText("放大器特性实验");
    await expect(page.getByTestId("experiment-preview-list")).toContainText("傅里叶分析实验");
    await expect(page.getByTestId("experiment-preview-list")).not.toContainText("中断处理实验");

    const classPreviewItems = page.getByTestId("class-preview-item");
    await expect(classPreviewItems).toHaveCount(5);
    await expect(page.getByTestId("class-preview-list")).toContainText("自动化 1 班");
    await expect(page.getByTestId("class-preview-list")).toContainText("电子 1 班");
    await expect(page.getByTestId("class-preview-list")).not.toContainText("电子 2 班");
  });

  test("根据 mock 的班级实验数据渲染今日实验卡片", async ({ page }) => {
    await expect(page.getByText("今日实验")).toBeVisible();
    await expect(page.getByTestId("today-experiment-count")).toHaveText("共 1 个实验");
    await expect(page.getByTestId("today-experiment-list").getByTestId("class-experiment-card")).toHaveCount(1);
    await expect(page.getByTestId("today-experiment-list")).toContainText("放大器特性实验");
    await expect(page.getByTestId("today-experiment-list")).toContainText("自动化 1 班");
    await expect(page.getByTestId("today-experiment-list")).toContainText("实验楼 A201");
    await expect(page.getByTestId("today-experiment-list")).not.toContainText("时序逻辑实验");
  });
});
