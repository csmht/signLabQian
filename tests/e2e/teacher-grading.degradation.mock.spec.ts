import { expect, test, type Page } from "@playwright/test";
import { PREFIX_PATH } from "../../playwright.shared";
import { seedTeacherAuth } from "./helpers/auth";
import { mockTeacherGradingApis } from "./helpers/teacherGradingMocks";

test.describe("教师批改降级路径 mock API", () => {
  async function gotoGradingPage(page: Page) {
    await page.goto(
      `${PREFIX_PATH}/teacher/classes/CLS-001/experiments/1/detail?activeTab=grading&courseId=C-001&experimentId=101&className=自动化1班`
        + "&courseName=模拟电路&experimentName=放大器实验",
    );
  }

  test.beforeEach(async ({ page }) => {
    await seedTeacherAuth(page);
    await mockTeacherGradingApis(page);
    await gotoGradingPage(page);
  });

  test("统计接口失败时仍显示提交列表并允许直接评分", async ({ page }) => {
    await expect(
      page.getByText("步骤类型与完成统计加载失败，当前仍可查看提交列表并直接评分"),
    ).toBeVisible();
    await expect(page.getByText("学生一号")).toBeVisible();

    await page.getByText("学生一号").click();

    await expect(page.getByRole("button", { name: "批改" })).toBeVisible();
    await expect(page.getByText("提交时间: 2026/03/21 09:00")).toBeVisible();
  });

  test("统计接口失败时仍可打开批改弹窗并保存评分", async ({ page }) => {
    await page.getByText("学生一号").click();
    await page.getByRole("button", { name: "批改" }).click();

    await expect(page.getByText("当前无法展示步骤详情")).toBeVisible();
    await page.getByPlaceholder("请输入 0-100 分").fill("95");
    await page.getByRole("button", { name: "保存" }).click();

    await expect(page.getByText("批改成功")).toBeVisible();
    await expect(page.getByText("得分: 95")).toBeVisible();
    await expect(page.getByRole("button", { name: "重新批改" })).toBeVisible();
  });

  test("submissions 接口失败时显示明确错误而不是空状态", async ({ page }) => {
    await mockTeacherGradingApis(page, {
      submissionsStatus: "error",
      statisticsStatus: "success",
    });
    await gotoGradingPage(page);

    await expect(page.getByText("提交记录加载失败，请重试")).toBeVisible();
    await expect(page.getByRole("button", { name: "重试" })).toBeVisible();
    await expect(page.getByText("暂无学生数据")).not.toBeVisible();
    await expect(page.getByText("学生一号")).not.toBeVisible();
  });
});
