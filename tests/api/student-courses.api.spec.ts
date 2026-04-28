import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseListAttendanceRecord,
  ApiResponsePageResponseClassExperimentDetailResponse,
  ApiResponseStudentAttendanceStats,
  ApiResponseStudentExperimentDetailResponse,
  ClassExperimentDetailResponse,
  LoginResponse,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedStudentApi,
  hasStudentCredentials,
  missingStudentCredentialsMessage,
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

test.describe("学生课程 API", () => {
  test.skip(!hasStudentCredentials, missingStudentCredentialsMessage);

  let api: APIRequestContext;
  let auth: LoginResponse;

  test.beforeAll(async ({ playwright }) => {
    const context = await createAuthenticatedStudentApi(playwright);
    api = context.api;
    auth = context.auth;
  });

  test.afterAll(async () => {
    await api?.dispose();
  });

  test("登录接口返回学生身份和 token", async () => {
    expect(auth.username).toBe(process.env.E2E_STUDENT_USERNAME);
    expect(auth.role).toBe("student");
    expectNonEmptyString(auth.name, "name");
    expectNonEmptyString(auth.token, "token");
  });

  test("班级实验列表接口返回学生课程数据", async () => {
    const response = await api.get("api/student/experiments/class-experiments");

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(body);

    const records = getClassExperimentRecords(body);
    expect(Array.isArray(records)).toBeTruthy();
    test.skip(records.length === 0, "当前学生没有班级实验数据");

    const firstRecord = records[0];
    expectNonEmptyString(firstRecord?.courseId, "courseId");
    expectNonEmptyString(firstRecord?.courseName, "courseName");
    expect(firstRecord?.classExperimentId).toBeGreaterThan(0);
  });

  test("班级实验列表可被前端正确聚合成课程列表", async () => {
    const response = await api.get("api/student/experiments/class-experiments");
    const body = (await response.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(body);

    const courseMap = new Map<string, ClassExperimentDetailResponse[]>();
    for (const record of getClassExperimentRecords(body)) {
      if (!record.courseId) continue;
      const existing = courseMap.get(record.courseId) ?? [];
      courseMap.set(record.courseId, [...existing, record]);
    }

    test.skip(courseMap.size === 0, "当前学生没有可聚合的课程数据");
    expect(courseMap.size).toBeGreaterThan(0);

    const [courseId, records] = Array.from(courseMap.entries())[0]!;
    expectNonEmptyString(courseId, "grouped courseId");
    expect(records.length).toBeGreaterThan(0);
    expectNonEmptyString(records[0]?.courseName, "grouped courseName");
  });

  test("实验详情接口返回步骤数据", async () => {
    const classExperimentsResponse = await api.get("api/student/experiments/class-experiments");
    const classExperimentsBody =
      (await classExperimentsResponse.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(classExperimentsBody);

    const scenario = getClassExperimentRecords(classExperimentsBody).find(
      (record) => record.experimentId && record.classCode
    );

    test.skip(!scenario, "当前学生没有可用于查询详情的实验");

    const response = await api.get(`api/student/experiments/${scenario!.experimentId}`, {
      params: {
        classCode: scenario!.classCode!,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponseStudentExperimentDetailResponse;
    expectSuccessEnvelope(body);

    expect(body.data?.experimentId).toBe(scenario!.experimentId);
    expectNonEmptyString(body.data?.experimentName, "experimentName");
    expect(Array.isArray(body.data?.procedures)).toBeTruthy();
  });

  test("学生考勤接口返回统计和记录列表", async () => {
    const [statsResponse, recordsResponse] = await Promise.all([
      api.get("api/student/attendance/stats"),
      api.get("api/student/attendance/records"),
    ]);

    expect(statsResponse.ok()).toBeTruthy();
    expect(recordsResponse.ok()).toBeTruthy();

    const statsBody = (await statsResponse.json()) as ApiResponseStudentAttendanceStats;
    const recordsBody = (await recordsResponse.json()) as ApiResponseListAttendanceRecord;

    expectSuccessEnvelope(statsBody);
    expectSuccessEnvelope(recordsBody);

    expect(statsBody.data?.totalAttendance).toBeGreaterThanOrEqual(0);
    expect(statsBody.data?.normalAttendance).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(recordsBody.data)).toBeTruthy();
  });
});
