import type { Page, Route } from "@playwright/test";

function fulfillJson(route: Route, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(body),
  });
}

interface TeacherGradingMockOptions {
  submissionsStatus?: "success" | "error";
  statisticsStatus?: "success" | "error";
}

export async function mockTeacherGradingApis(
  page: Page,
  options: TeacherGradingMockOptions = {},
) {
  const {
    submissionsStatus = "success",
    statisticsStatus = "error",
  } = options;
  const submissionState = {
    isGraded: 0,
    score: null as number | null,
    teacherComment: null as string | null,
  };

  await page.route("**/api/teacher/procedure-submissions/class**", async (route) => {
    if (submissionsStatus === "error") {
      await fulfillJson(
        route,
        {
          code: 500,
          message: "submissions unavailable",
          data: null,
        },
        500,
      );
      return;
    }

    await fulfillJson(route, {
      code: 200,
      message: "success",
      data: [
        {
          id: 5001,
          procedureId: 3001,
          number: 1,
          studentUsername: "2021001",
          studentName: "学生一号",
          submissionTime: "2026-03-21T09:00:00",
          isGraded: submissionState.isGraded,
          score: submissionState.score,
          teacherComment: submissionState.teacherComment,
        },
      ],
    });
  });

  await page.route("**/api/teacher/students/classes/experiments/statistics**", async (route) => {
    if (statisticsStatus === "success") {
      await fulfillJson(route, {
        code: 200,
        message: "success",
        data: {
          totalStudents: 1,
          procedureStatistics: [
            {
              id: 3001,
              type: 1,
              procedureName: "视频观看",
            },
          ],
          studentCompletions: [
            {
              studentUsername: "2021001",
              studentName: "学生一号",
              completedCount: 1,
              totalScore: 0,
              progress: "0%",
            },
          ],
        },
      });
      return;
    }

    await fulfillJson(
      route,
      {
        code: 500,
        message: "statistics unavailable",
        data: null,
      },
      500,
    );
  });

  await page.route("**/api/teacher/procedure-submissions/*/grade", async (route) => {
    const body = route.request().postDataJSON() as {
      score?: number;
      teacherComment?: string;
    };

    submissionState.isGraded = 1;
    submissionState.score = body.score ?? null;
    submissionState.teacherComment = body.teacherComment ?? null;

    await fulfillJson(route, {
      code: 200,
      message: "success",
      data: true,
    });
  });
}
