import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseStudentProcedureDetailWithoutAnswerResponse,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedStudentApi,
  createAuthenticatedTeacherApi,
  hasStudentCredentials,
  hasTeacherCredentials,
  missingStudentCredentialsMessage,
  missingTeacherCredentialsMessage,
} from "./helpers/auth";
import { expectSuccessEnvelope } from "./helpers/contracts";

test.describe("学生端数据收集 remark 重构 API 验证", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!hasTeacherCredentials, missingTeacherCredentialsMessage);
  test.skip(!hasStudentCredentials, missingStudentCredentialsMessage);

  let teacherApi: APIRequestContext;
  let studentApi: APIRequestContext;

  /** 教师端创建的步骤 ID，用于清理 */
  const createdProcedureIds: number[] = [];
  const suffix = Date.now().toString(36);

  test.beforeAll(async ({ playwright }) => {
    const teacherCtx = await createAuthenticatedTeacherApi(playwright);
    teacherApi = teacherCtx.api;

    const studentCtx = await createAuthenticatedStudentApi(playwright);
    studentApi = studentCtx.api;
  });

  test.afterAll(async () => {
    for (const id of createdProcedureIds) {
      await teacherApi.delete(`/api/teacher/procedures/${id}`).catch(() => {});
    }
    await teacherApi?.dispose();
    await studentApi?.dispose();
  });

  test("学生端已完成接口返回 DataCollectionDetail 含 fillBlankRemark", async () => {
    // 1. 教师端：找一个实验
    const expRes = await teacherApi.get("/api/teacher/experiments");
    expect(expRes.ok()).toBeTruthy();
    const expBody = await expRes.json();
    expectSuccessEnvelope(expBody);
    const experiments = expBody.data ?? [];
    test.skip(experiments.length === 0, "没有实验数据");

    const expId = experiments[0].id;

    // 2. 教师端：创建填空数据收集步骤
    const createRes = await teacherApi.post("/api/teacher/procedures/data-collection", {
      data: {
        experimentId: expId,
        remark: `E2E学生端测试-填空-${suffix}`,
        proportion: 10,
        isSkip: false,
        dataType: 1,
        dataFields: [
          { fieldName: "电压", value: "220" },
          { fieldName: "电流", value: "5", tolerance: 10 },
        ],
        tolerance: 5,
        needPhoto: false,
        needDoc: false,
        offsetMinutes: 0,
        durationMinutes: 60,
      },
    });
    expect(createRes.ok()).toBeTruthy();
    const createBody = await createRes.json();
    expectSuccessEnvelope(createBody);
    const procedureId = createBody.data;
    expect(procedureId).toBeGreaterThan(0);
    createdProcedureIds.push(procedureId);

    // 3. 学生端：查询未完成步骤详情
    const courseId = experiments[0].courseId ?? "";
    test.skip(!courseId, "实验没有关联课程");

    const uncompletedRes = await studentApi.get("/api/student/procedure-submissions/uncompleted", {
      params: { courseId, experimentId: expId, procedureId },
    });
    expect(uncompletedRes.ok()).toBeTruthy();

    const uncompletedBody =
      (await uncompletedRes.json()) as ApiResponseStudentProcedureDetailWithoutAnswerResponse;
    expectSuccessEnvelope(uncompletedBody);

    const detail = uncompletedBody.data;
    expect(detail).toBeDefined();

    // 4. 验证 dataCollectionDetail 使用新结构
    const dataCollectionDetail = detail!.dataCollectionDetail;
    test.skip(!dataCollectionDetail, "步骤没有 dataCollectionDetail");

    // type=1 应该有 fillBlankRemark，不应该有旧 remark
    expect(dataCollectionDetail!.type).toBe(1);
    expect(dataCollectionDetail!.fillBlankRemark).toBeDefined();
    expect(dataCollectionDetail!.fillBlankRemark?.fillBlanks).toBeDefined();

    // fillBlanks 现在是 DataField[] 数组
    const fillBlanks = dataCollectionDetail!.fillBlankRemark!.fillBlanks!;
    const voltageField = fillBlanks.find(f => f.fieldName === "电压");
    expect(voltageField?.value).toBe("220");
    const currentField = fillBlanks.find(f => f.fieldName === "电流");
    expect(currentField?.value).toBe("5");
    // tolerance 已合并到 fillBlanks 每个元素中
    expect(currentField?.tolerance).toBe(10);

    // tableRemark 应为 null
    expect(dataCollectionDetail!.tableRemark).toBeNull();

    // 旧 remark 字段不应存在
    expect((dataCollectionDetail as Record<string, unknown>).remark).toBeUndefined();
  });

  test("学生端已完成接口返回 DataCollectionDetail 含 tableRemark", async () => {
    const expRes = await teacherApi.get("/api/teacher/experiments");
    const expBody = await expRes.json();
    const experiments = expBody.data ?? [];
    test.skip(experiments.length === 0, "没有实验数据");

    const expId = experiments[0].id;

    // 教师端：创建表格数据收集步骤
    const createRes = await teacherApi.post("/api/teacher/procedures/data-collection", {
      data: {
        experimentId: expId,
        remark: `E2E学生端测试-表格-${suffix}`,
        proportion: 15,
        isSkip: false,
        dataType: 2,
        tableRowHeaders: ["Trial1", "Trial2"],
        tableColumnHeaders: ["Force", "Distance"],
        tableCellAnswers: [
          { rowIndex: 0, columnIndex: 0, value: "10" },
          { rowIndex: 0, columnIndex: 1, value: "2.5" },
          { rowIndex: 1, columnIndex: 0, value: "15", tolerance: 5 },
          { rowIndex: 1, columnIndex: 1, value: "3.0" },
        ],
        tableColumnTolerances: [{ columnIndex: 1, tolerance: 8 }],
        tolerance: 3,
        needPhoto: false,
        needDoc: false,
        offsetMinutes: 0,
        durationMinutes: 60,
      },
    });
    expect(createRes.ok()).toBeTruthy();
    const createBody = await createRes.json();
    expectSuccessEnvelope(createBody);
    const procedureId = createBody.data;
    createdProcedureIds.push(procedureId);

    // 学生端查询
    const courseId = experiments[0].courseId ?? "";
    test.skip(!courseId, "实验没有关联课程");

    const uncompletedRes = await studentApi.get("/api/student/procedure-submissions/uncompleted", {
      params: { courseId, experimentId: expId, procedureId },
    });
    expect(uncompletedRes.ok()).toBeTruthy();

    const uncompletedBody =
      (await uncompletedRes.json()) as ApiResponseStudentProcedureDetailWithoutAnswerResponse;
    expectSuccessEnvelope(uncompletedBody);

    const detail = uncompletedBody.data;
    const dcd = detail?.dataCollectionDetail;
    test.skip(!dcd, "步骤没有 dataCollectionDetail");

    // type=2 应该有 tableRemark
    expect(dcd!.type).toBe(2);
    expect(dcd!.tableRemark).toBeDefined();

    const tr = dcd!.tableRemark!;
    expect(tr.tableRowHeaders).toEqual(["Trial1", "Trial2"]);
    expect(tr.tableColumnHeaders).toEqual(["Force", "Distance"]);

    // tableCellAnswers 现在是 TableCellAnswer[] 数组
    const cellAnswers = tr.tableCellAnswers!;
    expect(cellAnswers.find(c => c.rowIndex === 0 && c.columnIndex === 0)?.value).toBe("10");
    expect(cellAnswers.find(c => c.rowIndex === 1 && c.columnIndex === 0)?.value).toBe("15");
    // tolerance 已合并到 tableCellAnswers 每个元素中
    expect(cellAnswers.find(c => c.rowIndex === 1 && c.columnIndex === 0)?.tolerance).toBe(5);

    // columnTolerances 现在是 ColumnTolerance[] 数组（使用 columnIndex）
    const colTol = tr.columnTolerances!;
    expect(colTol.find(c => c.columnIndex === 1)?.tolerance).toBe(8);

    expect(dcd!.fillBlankRemark).toBeNull();

    // 旧 remark 字段不应存在
    expect((dcd as Record<string, unknown>).remark).toBeUndefined();
  });
});
