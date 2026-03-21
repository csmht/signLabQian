import { expect, test } from "@playwright/test";
import { clearQueryCache, queryClient } from "../../src/core/api/queryClient";

test.describe("query cache logic", () => {
  test.beforeEach(() => {
    clearQueryCache();
  });

  test.afterEach(() => {
    clearQueryCache();
  });

  test("clearQueryCache clears existing query data", async () => {
    queryClient.setQueryData(["user", "teacher001"], {
      username: "teacher001",
      role: "teacher",
    });
    queryClient.setQueryData(["courses"], [{ courseId: "C-001" }]);

    expect(queryClient.getQueryData(["user", "teacher001"])).toEqual({
      username: "teacher001",
      role: "teacher",
    });
    expect(queryClient.getQueryData(["courses"])).toEqual([{ courseId: "C-001" }]);

    clearQueryCache();

    expect(queryClient.getQueryData(["user", "teacher001"])).toBeUndefined();
    expect(queryClient.getQueryData(["courses"])).toBeUndefined();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
