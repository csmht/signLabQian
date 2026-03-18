import type { Page } from "@playwright/test";

type UserInfo = {
  userId: number;
  username: string;
  name: string;
  role: "teacher" | "admin" | "student";
};

function encodeBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function createMockJwt(userInfo: UserInfo) {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encodeBase64Url(
    JSON.stringify({
      sub: String(userInfo.userId),
      username: userInfo.username,
      role: userInfo.role,
      iat: now,
      exp: now + 60 * 60,
    })
  );

  return `${header}.${payload}.mock-signature`;
}

export const mockTeacherUser: UserInfo = {
  userId: 10001,
  username: "teacher001",
  name: "张老师",
  role: "teacher",
};

export const mockStudentUser: UserInfo = {
  userId: 2021001,
  username: "2021001",
  name: "学生一号",
  role: "student",
};

export async function seedAuth(page: Page, userInfo: UserInfo) {
  const token = createMockJwt(userInfo);

  await page.addInitScript(
    ({ injectedToken, injectedUser }) => {
      localStorage.setItem("token", injectedToken);
      localStorage.setItem("userInfo", JSON.stringify(injectedUser));
    },
    {
      injectedToken: token,
      injectedUser: userInfo,
    }
  );
}

export async function seedTeacherAuth(page: Page) {
  await seedAuth(page, mockTeacherUser);
}

export async function seedStudentAuth(page: Page) {
  await seedAuth(page, mockStudentUser);
}
