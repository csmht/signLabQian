import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseListExperimentResponse,
  ApiResponsePageResponseClassExperimentDetailResponse,
  ApiResponsePageResponseClassResponse,
  ApiResponsePageResponseCourseResponse,
  LoginResponse,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedTeacherApi,
  hasTeacherCredentials,
  missingTeacherCredentialsMessage,
} from "./helpers/auth";
import { expectNonEmptyString, expectSuccessEnvelope } from "./helpers/contracts";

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
    const response = await api.post("/api/teacher/courses/query", {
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
    const response = await api.get("/api/teacher/experiments");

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
    const response = await api.post("/api/teacher/class/query", {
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
    const response = await api.get("/api/teacher/experiments/class-experiments", {
      params: {
        pageable: false,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(body);

    expect(Array.isArray(body.data?.records)).toBeTruthy();
    expect(body.data?.total).toBeGreaterThanOrEqual(0);

    const firstSchedule = body.data?.records?.[0];
    if (firstSchedule) {
      expect(firstSchedule.classExperimentId).toBeGreaterThan(0);
      expectNonEmptyString(firstSchedule.experimentName, "experimentName");
      expectNonEmptyString(firstSchedule.classCode, "classCode");
      expectNonEmptyString(firstSchedule.startTime, "startTime");
    }
  });
});
