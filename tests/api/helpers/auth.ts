import { expect, type APIRequestContext, type PlaywrightWorkerArgs } from "@playwright/test";
import type { ApiResponseLoginResponse, LoginResponse } from "../../../src/core/api/generated/types.gen";
import { API_BASE_URL } from "../../../playwright.shared";
import { expectNonEmptyString, expectSuccessEnvelope } from "./contracts";

type PlaywrightInstance = PlaywrightWorkerArgs["playwright"];

type CredentialSet = {
  password?: string;
  username?: string;
};

const teacherCredentials: CredentialSet = {
  username: process.env.E2E_TEACHER_USERNAME,
  password: process.env.E2E_TEACHER_PASSWORD,
};

const studentCredentials: CredentialSet = {
  username: process.env.E2E_STUDENT_USERNAME,
  password: process.env.E2E_STUDENT_PASSWORD,
};

export const hasTeacherCredentials = Boolean(
  teacherCredentials.username && teacherCredentials.password
);
export const hasStudentCredentials = Boolean(
  studentCredentials.username && studentCredentials.password
);
export const missingTeacherCredentialsMessage =
  "需要设置 E2E_TEACHER_USERNAME / E2E_TEACHER_PASSWORD 才能执行真实 API 测试";
export const missingStudentCredentialsMessage =
  "需要设置 E2E_STUDENT_USERNAME / E2E_STUDENT_PASSWORD 才能执行真实 API 测试";

async function loginWithCredentials(
  playwright: PlaywrightInstance,
  credentials: CredentialSet,
  expectedRoles: string[],
  missingMessage: string
): Promise<LoginResponse> {
  if (!credentials.username || !credentials.password) {
    throw new Error(missingMessage);
  }

  const guestApi = await playwright.request.newContext({
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: "application/json",
    },
  });

  try {
    const response = await guestApi.post("/api/auth/login", {
      data: {
        username: credentials.username,
        password: credentials.password,
      },
    });

    expect(response.ok()).toBeTruthy();

    const body = (await response.json()) as ApiResponseLoginResponse;
    expectSuccessEnvelope(body);

    const auth = body.data;
    if (!auth) {
      throw new Error("登录接口没有返回 data");
    }

    expect(auth.username).toBe(credentials.username);
    expect(expectedRoles).toContain(auth.role ?? "");
    expectNonEmptyString(auth.token, "token");

    return auth;
  } finally {
    await guestApi.dispose();
  }
}

export async function loginAsTeacher(playwright: PlaywrightInstance): Promise<LoginResponse> {
  return loginWithCredentials(
    playwright,
    teacherCredentials,
    ["teacher", "admin"],
    missingTeacherCredentialsMessage
  );
}

export async function loginAsStudent(playwright: PlaywrightInstance): Promise<LoginResponse> {
  return loginWithCredentials(
    playwright,
    studentCredentials,
    ["student"],
    missingStudentCredentialsMessage
  );
}

export async function createAuthenticatedTeacherApi(
  playwright: PlaywrightInstance
): Promise<{ api: APIRequestContext; auth: LoginResponse }> {
  const auth = await loginAsTeacher(playwright);

  if (!auth.token) {
    throw new Error("登录成功但没有拿到 token");
  }

  const api = await playwright.request.newContext({
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: "application/json",
      Authorization: `Bearer ${auth.token}`,
    },
  });

  return { api, auth };
}

export async function createAuthenticatedStudentApi(
  playwright: PlaywrightInstance
): Promise<{ api: APIRequestContext; auth: LoginResponse }> {
  const auth = await loginAsStudent(playwright);

  if (!auth.token) {
    throw new Error("登录成功但没有拿到 token");
  }

  const api = await playwright.request.newContext({
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: "application/json",
      Authorization: `Bearer ${auth.token}`,
    },
  });

  return { api, auth };
}
