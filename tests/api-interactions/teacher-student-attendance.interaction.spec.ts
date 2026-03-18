import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseAttendanceListResponse,
  ApiResponseBoolean,
  ApiResponsePageResponseClassExperimentDetailResponse,
  ApiResponseStudentAttendanceStats,
  AttendanceListResponse,
  ClassExperimentDetailResponse,
  LoginResponse,
  StudentAttendanceInfo,
  StudentAttendanceStats,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedStudentApi,
  createAuthenticatedTeacherApi,
  hasStudentCredentials,
  hasTeacherCredentials,
  missingStudentCredentialsMessage,
  missingTeacherCredentialsMessage,
} from "../api/helpers/auth";
import { expectSuccessEnvelope } from "../api/helpers/contracts";

type AttendanceStatus = 1 | 2 | 3;
type AttendanceBucketField =
  | "normalAttendance"
  | "makeupAttendance"
  | "lateAttendance"
  | "crossClassAttendance";

const statusFieldMap: Record<AttendanceStatus | 4, AttendanceBucketField> = {
  1: "normalAttendance",
  2: "makeupAttendance",
  3: "lateAttendance",
  4: "crossClassAttendance",
};

const studentUsername = process.env.E2E_STUDENT_USERNAME;
const missingInteractionCredentialsMessage = [
  missingTeacherCredentialsMessage,
  missingStudentCredentialsMessage,
].join("；");

function getRecords(
  body: ApiResponsePageResponseClassExperimentDetailResponse
): ClassExperimentDetailResponse[] {
  const data = body.data;
  if (Array.isArray(data)) {
    return data;
  }
  return data?.records ?? [];
}

function getStudentStatsSnapshot(stats: StudentAttendanceStats | undefined) {
  return {
    totalAttendance: stats?.totalAttendance ?? 0,
    normalAttendance: stats?.normalAttendance ?? 0,
    makeupAttendance: stats?.makeupAttendance ?? 0,
    lateAttendance: stats?.lateAttendance ?? 0,
    crossClassAttendance: stats?.crossClassAttendance ?? 0,
  };
}

function buildExpectedStats(
  before: ReturnType<typeof getStudentStatsSnapshot>,
  originalStatus: AttendanceStatus,
  targetStatus: AttendanceStatus
) {
  return {
    ...before,
    [statusFieldMap[originalStatus]]: before[statusFieldMap[originalStatus]] - 1,
    [statusFieldMap[targetStatus]]: before[statusFieldMap[targetStatus]] + 1,
  };
}

function chooseTargetStatus(originalStatus: AttendanceStatus): AttendanceStatus {
  if (originalStatus === 1) return 3;
  return 1;
}

function findStudentAttendanceInfo(
  attendanceList: AttendanceListResponse | undefined,
  username: string
): StudentAttendanceInfo | undefined {
  return attendanceList?.normalAttendanceList?.find(
    (student) =>
      student.studentUsername === username &&
      student.attendanceStatus !== undefined &&
      student.attendanceStatus !== 4
  );
}

async function fetchStudentStats(api: APIRequestContext) {
  const response = await api.get("/api/student/attendance/stats");
  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as ApiResponseStudentAttendanceStats;
  expectSuccessEnvelope(body);
  return body.data;
}

async function fetchTeacherAttendanceByClassExperiment(
  api: APIRequestContext,
  classExperimentId: number
) {
  const response = await api.get(
    `/api/teacher/attendance/by-class-experiment/${classExperimentId}`
  );
  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as ApiResponseAttendanceListResponse;
  expectSuccessEnvelope(body);
  return body.data;
}

async function updateAttendanceStatus(
  api: APIRequestContext,
  classExperimentId: number,
  username: string,
  attendanceStatus: AttendanceStatus
) {
  const response = await api.post("/api/teacher/attendance/update", {
    data: {
      classExperimentId,
      studentUsername: username,
      attendanceStatus,
    },
  });

  expect(response.ok()).toBeTruthy();

  const body = (await response.json()) as ApiResponseBoolean;
  expectSuccessEnvelope(body);
  expect(body.data).toBeTruthy();
}

test.describe("教师/学生 API 交互", () => {
  test.skip(
    !(hasTeacherCredentials && hasStudentCredentials),
    missingInteractionCredentialsMessage
  );

  let teacherApi: APIRequestContext;
  let studentApi: APIRequestContext;
  let teacherAuth: LoginResponse;
  let studentAuth: LoginResponse;

  test.beforeAll(async ({ playwright }) => {
    const teacherContext = await createAuthenticatedTeacherApi(playwright);
    teacherApi = teacherContext.api;
    teacherAuth = teacherContext.auth;

    const studentContext = await createAuthenticatedStudentApi(playwright);
    studentApi = studentContext.api;
    studentAuth = studentContext.auth;
  });

  test.afterAll(async () => {
    await teacherApi?.dispose();
    await studentApi?.dispose();
  });

  test("教师修改签到状态后，学生签到统计同步变化，并可恢复原状态", async () => {
    expect(["teacher", "admin"]).toContain(teacherAuth.role);
    expect(studentAuth.role).toBe("student");
    expect(studentAuth.username).toBe(studentUsername);

    const classExperimentsResponse = await studentApi.get(
      "/api/student/experiments/class-experiments"
    );
    expect(classExperimentsResponse.ok()).toBeTruthy();

    const classExperimentsBody =
      (await classExperimentsResponse.json()) as ApiResponsePageResponseClassExperimentDetailResponse;
    expectSuccessEnvelope(classExperimentsBody);

    let scenario:
      | {
          classExperiment: ClassExperimentDetailResponse;
          studentAttendance: StudentAttendanceInfo;
        }
      | undefined;

    for (const classExperiment of getRecords(classExperimentsBody)) {
      if (!classExperiment.classExperimentId || !studentUsername) continue;
      const attendanceList = await fetchTeacherAttendanceByClassExperiment(
        teacherApi,
        classExperiment.classExperimentId
      );
      const studentAttendance = findStudentAttendanceInfo(attendanceList, studentUsername);
      if (studentAttendance) {
        scenario = { classExperiment, studentAttendance };
        break;
      }
    }

    test.skip(
      !scenario,
      "没有找到可安全回滚的签到记录，交互测试需要学生已有签到记录"
    );

    const classExperimentId = scenario!.classExperiment.classExperimentId!;
    const originalStatus = scenario!.studentAttendance.attendanceStatus as AttendanceStatus;
    const targetStatus = chooseTargetStatus(originalStatus);
    const beforeStats = getStudentStatsSnapshot(await fetchStudentStats(studentApi));
    const expectedAfter = buildExpectedStats(beforeStats, originalStatus, targetStatus);

    try {
      await updateAttendanceStatus(teacherApi, classExperimentId, studentUsername!, targetStatus);

      await expect
        .poll(async () => {
          const attendanceList = await fetchTeacherAttendanceByClassExperiment(
            teacherApi,
            classExperimentId
          );
          return findStudentAttendanceInfo(attendanceList, studentUsername!)?.attendanceStatus;
        })
        .toBe(targetStatus);

      await expect
        .poll(async () =>
          JSON.stringify(getStudentStatsSnapshot(await fetchStudentStats(studentApi)))
        )
        .toBe(JSON.stringify(expectedAfter));
    } finally {
      await updateAttendanceStatus(teacherApi, classExperimentId, studentUsername!, originalStatus);

      await expect
        .poll(async () => {
          const attendanceList = await fetchTeacherAttendanceByClassExperiment(
            teacherApi,
            classExperimentId
          );
          return findStudentAttendanceInfo(attendanceList, studentUsername!)?.attendanceStatus;
        })
        .toBe(originalStatus);

      await expect
        .poll(async () =>
          JSON.stringify(getStudentStatsSnapshot(await fetchStudentStats(studentApi)))
        )
        .toBe(JSON.stringify(beforeStats));
    }
  });
});
