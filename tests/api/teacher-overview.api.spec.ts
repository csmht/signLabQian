import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseClassExperimentStatisticsResponse,
  ApiResponseListStudentProcedureSubmissionResponse,
  ApiResponseListExperimentResponse,
  ApiResponsePageResponseClassExperimentDetailResponse,
  ApiResponsePageResponseClassResponse,
  ApiResponsePageResponseCourseResponse,
  ApiResponseStudentProcedureCompletionResponse,
  ApiResponseStudentProcedureDetailCompletionResponse,
  ClassExperimentDetailResponse,
  LoginResponse,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedTeacherApi,
  hasTeacherCredentials,
  missingTeacherCredentialsMessage,
} from "./helpers/auth";
import { expectNonEmptyString, expectSuccessEnvelope } from "./helpers/contracts";

function getClassExperimentRecords(
  body: ApiResponsePageResponseClassExperimentDetailResponse
): ClassExperimentDetailResponse[] {
  const data = body.data;
  if (Array.isArray(data)) {
    return data;
  }
  return data?.records ?? [];
}

test.describe("教师概览 API", () => {
  test.skip(!hasTeacherCredentials, missingTeacherCredentialsMessage);

  let api: APIRequestContext;
  let auth: LoginResponse;

  test.beforeAll(async ({ playwright }) => {
    const context = await createAuthenticatedTeacherApi(playwright);
    api = context.api;
    auth = context.auth;
  });

  test.afterAll(async () => {
    await api?.dispose();
  });

  test("登录接口返回教师身份和 token", async () => {
    expect(auth.username).toBe(process.env.E2E_TEACHER_USERNAME);
    expect(["teacher", "admin"]).toContain(auth.role);
    expectNonEmptyString(auth.name, "name");
    expectNonEmptyString(auth.token, "token");
  });

  test("课程概览接口返回课程分页数据", async () => {
    const response = await api.post("api/teacher/courses/query", {
      data: {
        pageable: false,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponsePageResponseCourseResponse;
    expectSuccessEnvelope(body);

    expect(Array.isArray(body.data?.records)).toBeTruthy();
    expect(body.data?.total).toBeGreaterThanOrEqual(0);

    const firstCourse = body.data?.records?.[0];
    if (firstCourse) {
      expectNonEmptyString(firstCourse.courseId, "courseId");
      expectNonEmptyString(firstCourse.courseName, "courseName");
    }
  });

  test("实验概览接口返回实验列表", async () => {
    const response = await api.get("api/teacher/experiments");

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponseListExperimentResponse;
    expectSuccessEnvelope(body);

    expect(Array.isArray(body.data)).toBeTruthy();

    const firstExperiment = body.data?.[0];
    if (firstExperiment) {
      expect(firstExperiment.id).toBeGreaterThan(0);
      expectNonEmptyString(firstExperiment.experimentName, "experimentName");
    }
  });

  test("班级概览接口返回班级分页数据", async () => {
    const response = await api.post("api/teacher/class/query", {
      data: {
        pageable: false,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponsePageResponseClassResponse;
    expectSuccessEnvelope(body);

    expect(Array.isArray(body.data?.records)).toBeTruthy();
    expect(body.data?.total).toBeGreaterThanOrEqual(0);

    const firstClass = body.data?.records?.[0];
    if (firstClass) {
      expectNonEmptyString(firstClass.classCode, "classCode");
      expectNonEmptyString(firstClass.className, "className");
      expect(firstClass.studentCount).toBeGreaterThanOrEqual(0);
    }
  });

  test("班级实验概览接口返回实验安排列表", async () => {
    const response = await api.get("api/teacher/experiments/class-experiments", {
      params: {
        pageable: false,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(body);

    expect(Array.isArray(body.data?.records)).toBeTruthy();
    expect(body.data?.total).toBeGreaterThanOrEqual(0);

    const firstSchedule = body.data?.records?.find(
      (r) => r.classExperimentId && r.classCode && r.experimentName && r.startTime
    );
    if (firstSchedule) {
      expect(firstSchedule.classExperimentId).toBeGreaterThan(0);
      expectNonEmptyString(firstSchedule.experimentName, "experimentName");
      expectNonEmptyString(firstSchedule.classCode, "classCode");
      expectNonEmptyString(firstSchedule.startTime, "startTime");
    }
  });

  test("班级实验相关教师接口支持新的 classExperimentId 和签到查询参数", async () => {
    const classExperimentsResponse = await api.get(
      "api/teacher/experiments/class-experiments",
      {
        params: {
          pageable: false,
        },
      }
    );

    expect(classExperimentsResponse.ok()).toBeTruthy();

    const classExperimentsBody =
      (await classExperimentsResponse.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(classExperimentsBody);

    const scenario = getClassExperimentRecords(classExperimentsBody).find(
      (record) =>
        record.classExperimentId &&
        record.classCode &&
        record.experimentId !== undefined
    );

    test.skip(!scenario, "当前教师没有可用于班级实验接口验证的数据");

    const classExperimentId = scenario!.classExperimentId!;

    const submissionsResponse = await api.get("api/teacher/procedure-submissions/class", {
      params: {
        classExperimentId,
      },
    });
    expect(submissionsResponse.ok()).toBeTruthy();

    const submissionsBody =
      (await submissionsResponse.json()) as ApiResponseListStudentProcedureSubmissionResponse;
    expectSuccessEnvelope(submissionsBody);
    expect(Array.isArray(submissionsBody.data)).toBeTruthy();

    const statisticsResponse = await api.get(
      "api/teacher/students/classes/experiments/statistics",
      {
        params: {
          classExperimentId,
        },
      }
    );
    expect(statisticsResponse.ok()).toBeTruthy();

    const statisticsBody =
      (await statisticsResponse.json()) as ApiResponseClassExperimentStatisticsResponse;
    expectSuccessEnvelope(statisticsBody);
    expect(statisticsBody.data?.totalStudents).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(statisticsBody.data?.procedureStatistics)).toBeTruthy();

    const studentUsername =
      statisticsBody.data?.studentCompletions?.find((student) => student.studentUsername)
        ?.studentUsername ??
      submissionsBody.data?.find((submission) => submission.studentUsername)?.studentUsername;

    test.skip(!studentUsername, "当前班级实验没有可用于教师学生步骤查询的学生数据");

    const completionResponse = await api.get(
      `api/teacher/students/${studentUsername}/experiments/procedures`,
      {
        params: {
          classExperimentId,
        },
      }
    );
    expect(completionResponse.ok()).toBeTruthy();

    const completionBody =
      (await completionResponse.json()) as ApiResponseStudentProcedureCompletionResponse;
    expectSuccessEnvelope(completionBody);
    expect(completionBody.data?.studentUsername).toBe(studentUsername);
    expect(Array.isArray(completionBody.data?.procedures)).toBeTruthy();

    const procedureId = completionBody.data?.procedures?.find((procedure) => procedure.id)?.id;
    test.skip(!procedureId, "当前学生没有可用于详情查询的步骤数据");

    const procedureDetailResponse = await api.get(
      `api/teacher/students/${studentUsername}/procedures/${procedureId}`,
      {
        params: {
          classExperimentId,
        },
      }
    );
    expect(procedureDetailResponse.ok()).toBeTruthy();

    const procedureDetailBody =
      (await procedureDetailResponse.json()) as ApiResponseStudentProcedureDetailCompletionResponse;
    expectSuccessEnvelope(procedureDetailBody);
    expect(procedureDetailBody.data?.studentUsername).toBe(studentUsername);
    expect(procedureDetailBody.data?.procedureId).toBe(procedureId);
  });
});
