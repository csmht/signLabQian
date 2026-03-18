import { expect } from "@playwright/test";

type ApiEnvelope<T> = {
  code?: number;
  message?: string;
  data?: T;
};

export function expectSuccessEnvelope<T>(body: ApiEnvelope<T>) {
  expect(body.code).toBe(200);
  expect(body.message?.trim().length ?? 0).toBeGreaterThan(0);
}

export function expectNonEmptyString(value: string | undefined, fieldName: string) {
  expect(value, `${fieldName} should be defined`).toBeTruthy();
  expect(value?.trim().length ?? 0, `${fieldName} should not be empty`).toBeGreaterThan(0);
}
