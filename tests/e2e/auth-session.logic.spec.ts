import { expect, test } from "@playwright/test";
import type { Router } from "vue-router";
import { clearAuthSession } from "../../src/core/api/authSession";
import { clearQueryCache, queryClient } from "../../src/core/api/queryClient";
import { setupRouteGuards } from "../../src/core/utils/routeGuards";

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length() {
    return this.store.size;
  }

  clear() {
    this.store.clear();
  }

  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string) {
    this.store.delete(key);
  }

  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
}

function encodeBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function createMockJwt(exp: number) {
  const header = encodeBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encodeBase64Url(
    JSON.stringify({
      sub: "10001",
      username: "teacher001",
      role: "teacher",
      iat: exp - 60,
      exp,
    }),
  );
  return `${header}.${payload}.mock-signature`;
}

test.describe("auth session logic", () => {
  const originalLocalStorage = globalThis.localStorage;
  const originalAtob = globalThis.atob;

  test.beforeAll(() => {
    if (typeof globalThis.atob !== "function") {
      Object.defineProperty(globalThis, "atob", {
        configurable: true,
        value: (value: string) => Buffer.from(value, "base64").toString("binary"),
      });
    }
  });

  test.beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: new MemoryStorage(),
    });
    clearQueryCache();
  });

  test.afterEach(() => {
    clearQueryCache();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: originalLocalStorage,
    });
  });

  test.afterAll(() => {
    Object.defineProperty(globalThis, "atob", {
      configurable: true,
      value: originalAtob,
    });
  });

  test("clearAuthSession clears local auth state and query cache", () => {
    localStorage.setItem("token", createMockJwt(Math.floor(Date.now() / 1000) + 60));
    localStorage.setItem(
      "userInfo",
      JSON.stringify({
        userId: 10001,
        username: "teacher001",
        name: "张老师",
        role: "teacher",
      }),
    );
    queryClient.setQueryData(["current-user"], { username: "teacher001" });

    clearAuthSession();

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("userInfo")).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });

  test("route guards clear auth session when token is expired", () => {
    const expiredToken = createMockJwt(Math.floor(Date.now() / 1000) - 60);
    localStorage.setItem("token", expiredToken);
    localStorage.setItem(
      "userInfo",
      JSON.stringify({
        userId: 10001,
        username: "teacher001",
        name: "张老师",
        role: "teacher",
      }),
    );
    queryClient.setQueryData(["courses"], [{ courseId: "C-001" }]);

    let guard:
      | ((to: { path: string; fullPath: string }, from: unknown, next: (value?: unknown) => void) => void)
      | undefined;

    const router = {
      beforeEach(fn: typeof guard) {
        guard = fn;
      },
    } as unknown as Router;

    setupRouteGuards(router);

    const nextCalls: unknown[] = [];
    guard?.(
      {
        path: "/teacher/overview/",
        fullPath: "/teacher/overview/?activeTab=overview",
      },
      {},
      (value?: unknown) => {
        nextCalls.push(value);
      },
    );

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("userInfo")).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(nextCalls).toEqual([
      {
        name: "/login",
        query: { redirect: "/teacher/overview/?activeTab=overview" },
      },
    ]);
  });
});
