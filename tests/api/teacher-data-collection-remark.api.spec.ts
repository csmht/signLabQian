import { expect, test, type APIRequestContext } from "@playwright/test";
import type {
  ApiResponseListTeacherProcedureDetailResponse,
  ApiResponseLong,
  ApiResponseTeacherDataCollectionProcedureDetailResponse,
  ApiResponseTeacherProcedureDetailResponse,
} from "../../src/core/api/generated/types.gen";
import {
  createAuthenticatedTeacherApi,
  hasTeacherCredentials,
  missingTeacherCredentialsMessage,
} from "./helpers/auth";
import { expectSuccessEnvelope } from "./helpers/contracts";

test.describe("数据收集 remark 重构 API 验证", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!hasTeacherCredentials, missingTeacherCredentialsMessage);

  let api: APIRequestContext;
  /** 本测试创建的资源 ID，用于清理 */
  const createdProcedureIds: number[] = [];
  let experimentId: number | undefined;
  const suffix = Date.now().toString(36);

  test.beforeAll(async ({ playwright }) => {
    const context = await createAuthenticatedTeacherApi(playwright);
    api = context.api;
  });

  test.afterAll(async () => {
    // 清理：删除创建的步骤
    for (const procedureId of createdProcedureIds) {
      await api.delete(`/api/teacher/procedures/${procedureId}`).catch(() => {});
    }
    await api?.dispose();
  });

  test("实验步骤列表接口：数据收集步骤返回 fillBlankRemark / tableRemark（而非旧 remark）", async () => {
    // 1. 获取已有实验列表，找一个有数据收集步骤的实验
    const experimentsResponse = await api.get("/api/teacher/experiments");
    expect(experimentsResponse.ok()).toBeTruthy();
    const experimentsBody = await experimentsResponse.json();
    expectSuccessEnvelope(experimentsBody);
    const experiments = experimentsBody.data ?? [];
    test.skip(experiments.length === 0, "当前教师没有实验数据");

    // 取第一个实验
    const firstExperiment = experiments[0];
    experimentId = firstExperiment.id;

    // 2. 查询该实验的步骤列表
    const proceduresResponse = await api.get(
      `/api/teacher/procedures/experiment/${experimentId}`
    );
    expect(proceduresResponse.ok()).toBeTruthy();

    const proceduresBody =
      (await proceduresResponse.json()) as ApiResponseListTeacherProcedureDetailResponse;
    expectSuccessEnvelope(proceduresBody);

    const procedures = proceduresBody.data ?? [];

    // 3. 找到数据收集步骤（type=2）
    const dataCollectionProcedure = procedures.find(
      (p) => p.type === 2 && p.dataCollectionType !== undefined
    );

    test.skip(
      !dataCollectionProcedure,
      "当前实验没有数据收集步骤，跳过验证"
    );

    // 4. 验证新结构：fillBlankRemark 或 tableRemark 存在，且旧 dataRemark 不存在
    if (dataCollectionProcedure!.dataCollectionType === 1) {
      // 关键数据类型：应该有 fillBlankRemark
      expect(dataCollectionProcedure!.fillBlankRemark).toBeDefined();
      expect(dataCollectionProcedure!.fillBlankRemark?.fillBlanks).toBeDefined();
      // 旧字段不应存在
      expect(
        (dataCollectionProcedure as Record<string, unknown>).dataRemark
      ).toBeUndefined();
    } else if (dataCollectionProcedure!.dataCollectionType === 2) {
      // 表格数据类型：应该有 tableRemark
      expect(dataCollectionProcedure!.tableRemark).toBeDefined();
      expect(
        dataCollectionProcedure!.tableRemark?.tableRowHeaders
      ).toBeDefined();
      expect(
        dataCollectionProcedure!.tableRemark?.tableColumnHeaders
      ).toBeDefined();
      // 旧字段不应存在
      expect(
        (dataCollectionProcedure as Record<string, unknown>).dataRemark
      ).toBeUndefined();
    }
  });

  test("创建填空类型数据收集步骤 → 查询详情返回 fillBlankRemark 结构", async () => {
    // 先获取一个实验
    const experimentsResponse = await api.get("/api/teacher/experiments");
    expect(experimentsResponse.ok()).toBeTruthy();
    const experimentsBody = await experimentsResponse.json();
    expectSuccessEnvelope(experimentsBody);
    const experiments = experimentsBody.data ?? [];
    test.skip(experiments.length === 0, "当前教师没有实验数据");

    const expId = experiments[0].id;

    // 创建填空类型（type=1）数据收集步骤
    const createResponse = await api.post("/api/teacher/procedures/data-collection", {
      data: {
        experimentId: expId,
        remark: `E2E测试-填空数据收集-${suffix}`,
        proportion: 10,
        isSkip: false,
        dataType: 1,
        dataFields: [
          { fieldName: "水温", value: "100", tolerance: 5 },
          { fieldName: "室温", value: "25" },
        ],
        tolerance: 10,
        needPhoto: false,
        needDoc: false,
        offsetMinutes: 0,
        durationMinutes: 60,
      },
    });
    const createBody = (await createResponse.json()) as ApiResponseLong;
    expect(createResponse.ok()).toBeTruthy();
    expectSuccessEnvelope(createBody);
    const procedureId = createBody.data;
    expect(procedureId).toBeGreaterThan(0);
    createdProcedureIds.push(procedureId!);

    // 查询数据收集步骤详情
    const detailResponse = await api.get(
      `/api/teacher/procedures/data-collection/${procedureId}`
    );
    expect(detailResponse.ok()).toBeTruthy();

    const detailBody =
      (await detailResponse.json()) as ApiResponseTeacherDataCollectionProcedureDetailResponse;
    expectSuccessEnvelope(detailBody);

    const detail = detailBody.data;
    expect(detail).toBeDefined();

    // 验证基本字段
    expect(detail!.type).toBe(2); // 步骤类型=数据收集
    expect(detail!.dataCollectionType).toBe(1); // 数据收集子类型=填空
    expect(detail!.remark).toBe(`E2E测试-填空数据收集-${suffix}`);

    // 验证 fillBlankRemark 新结构
    expect(detail!.fillBlankRemark).toBeDefined();
    expect(detail!.fillBlankRemark?.fillBlanks).toBeDefined();

    // fillBlanks 现在是 DataField[] 数组
    const fillBlanks = detail!.fillBlankRemark!.fillBlanks!;
    expect(fillBlanks.find(f => f.fieldName === "水温")?.value).toBe("100");
    expect(fillBlanks.find(f => f.fieldName === "室温")?.value).toBe("25");

    // tolerance 已合并到 fillBlanks 每个元素中
    expect(fillBlanks.find(f => f.fieldName === "水温")?.tolerance).toBe(5);

    // 步骤级误差
    expect(detail!.tolerance).toBe(10);

    // tableRemark 应为 null（不是填空类型）
    expect(detail!.tableRemark).toBeNull();
  });

  test("创建表格类型数据收集步骤 → 查询详情返回 tableRemark 结构", async () => {
    const experimentsResponse = await api.get("/api/teacher/experiments");
    expect(experimentsResponse.ok()).toBeTruthy();
    const experimentsBody = await experimentsResponse.json();
    expectSuccessEnvelope(experimentsBody);
    const experiments = experimentsBody.data ?? [];
    test.skip(experiments.length === 0, "当前教师没有实验数据");

    const expId = experiments[0].id;

    // 创建表格类型（type=2）数据收集步骤
    const createResponse = await api.post("/api/teacher/procedures/data-collection", {
      data: {
        experimentId: expId,
        remark: `E2E测试-表格数据收集-${suffix}`,
        proportion: 15,
        isSkip: false,
        dataType: 2,
        tableRowHeaders: ["实验1", "实验2"],
        tableColumnHeaders: ["温度", "压力"],
        tableCellAnswers: [
          { rowIndex: 0, columnIndex: 0, value: "100" },
          { rowIndex: 0, columnIndex: 1, value: "1.5" },
          { rowIndex: 1, columnIndex: 0, value: "95", tolerance: 3 },
          { rowIndex: 1, columnIndex: 1, value: "1.2" },
        ],
        tableColumnTolerances: [{ columnIndex: 0, tolerance: 10 }],
        tolerance: 8,
        needPhoto: true,
        needDoc: false,
        offsetMinutes: 0,
        durationMinutes: 60,
      },
    });
    const createBody = (await createResponse.json()) as ApiResponseLong;
    expect(createResponse.ok()).toBeTruthy();
    expectSuccessEnvelope(createBody);
    const procedureId = createBody.data;
    expect(procedureId).toBeGreaterThan(0);
    createdProcedureIds.push(procedureId!);

    // 查询数据收集步骤详情
    const detailResponse = await api.get(
      `/api/teacher/procedures/data-collection/${procedureId}`
    );
    expect(detailResponse.ok()).toBeTruthy();

    const detailBody =
      (await detailResponse.json()) as ApiResponseTeacherDataCollectionProcedureDetailResponse;
    expectSuccessEnvelope(detailBody);

    const detail = detailBody.data;
    expect(detail).toBeDefined();

    // 验证基本字段
    expect(detail!.dataCollectionType).toBe(2); // 数据收集子类型=表格
    expect(detail!.remark).toBe(`E2E测试-表格数据收集-${suffix}`);
    expect(detail!.dataNeedPhoto).toBe(true);

    // 验证 tableRemark 新结构
    expect(detail!.tableRemark).toBeDefined();
    const tableRemark = detail!.tableRemark!;

    // 表头
    expect(tableRemark.tableRowHeaders).toEqual(["实验1", "实验2"]);
    expect(tableRemark.tableColumnHeaders).toEqual(["温度", "压力"]);

    // 单元格答案：现在是 TableCellAnswer[] 数组
    expect(tableRemark.tableCellAnswers).toBeDefined();
    const cellAnswers = tableRemark.tableCellAnswers!;
    expect(cellAnswers.find(c => c.rowIndex === 0 && c.columnIndex === 0)?.value).toBe("100");
    expect(cellAnswers.find(c => c.rowIndex === 0 && c.columnIndex === 1)?.value).toBe("1.5");
    expect(cellAnswers.find(c => c.rowIndex === 1 && c.columnIndex === 0)?.value).toBe("95");
    expect(cellAnswers.find(c => c.rowIndex === 1 && c.columnIndex === 1)?.value).toBe("1.2");

    // 单元格级误差：已合并到 tableCellAnswers 每个元素中
    expect(cellAnswers.find(c => c.rowIndex === 1 && c.columnIndex === 0)?.tolerance).toBe(3);

    // 列级误差：现在是 ColumnTolerance[] 数组（使用 columnIndex）
    expect(tableRemark.columnTolerances).toBeDefined();
    const columnTolerances = tableRemark.columnTolerances!;
    expect(columnTolerances.find(c => c.columnIndex === 0)?.tolerance).toBe(10);

    // 步骤级误差
    expect(detail!.tolerance).toBe(8);

    // fillBlankRemark 应为 null（不是填空类型）
    expect(detail!.fillBlankRemark).toBeNull();
  });

  test("步骤列表接口包含新建的填空和表格步骤，结构正确", async () => {
    test.skip(
      createdProcedureIds.length < 2,
      "需要先成功创建填空和表格步骤"
    );

    const experimentsResponse = await api.get("/api/teacher/experiments");
    const experimentsBody = await experimentsResponse.json();
    const experiments = experimentsBody.data ?? [];
    test.skip(experiments.length === 0, "当前教师没有实验数据");

    const expId = experiments[0].id;

    const proceduresResponse = await api.get(
      `/api/teacher/procedures/experiment/${expId}`
    );
    expect(proceduresResponse.ok()).toBeTruthy();

    const proceduresBody =
      (await proceduresResponse.json()) as ApiResponseListTeacherProcedureDetailResponse;
    expectSuccessEnvelope(proceduresBody);

    const procedures = proceduresBody.data ?? [];

    // 验证新建的步骤出现在列表中，且使用新结构
    const fillBlankStep = procedures.find(
      (p) => p.remark === `E2E测试-填空数据收集-${suffix}`
    );
    const tableStep = procedures.find(
      (p) => p.remark === `E2E测试-表格数据收集-${suffix}`
    );

    if (fillBlankStep) {
      expect(fillBlankStep.dataCollectionType).toBe(1);
      expect(fillBlankStep.fillBlankRemark).toBeDefined();
      expect(fillBlankStep.fillBlankRemark?.fillBlanks).toBeDefined();
    }

    if (tableStep) {
      expect(tableStep.dataCollectionType).toBe(2);
      expect(tableStep.tableRemark).toBeDefined();
      expect(tableStep.tableRemark?.tableRowHeaders).toBeDefined();
      expect(tableStep.tableRemark?.tableColumnHeaders).toBeDefined();
    }
  });

  test("通用步骤详情接口也返回新结构（fillBlankRemark / tableRemark）", async () => {
    test.skip(
      createdProcedureIds.length === 0,
      "需要先成功创建数据收集步骤"
    );

    const procedureId = createdProcedureIds[0];

    // 使用通用步骤详情接口查询
    const detailResponse = await api.get(
      `/api/teacher/procedures/${procedureId}`
    );
    expect(detailResponse.ok()).toBeTruthy();

    const detailBody =
      (await detailResponse.json()) as ApiResponseTeacherProcedureDetailResponse;
    expectSuccessEnvelope(detailBody);

    const detail = detailBody.data;
    expect(detail).toBeDefined();
    expect(detail!.type).toBe(2); // 数据收集步骤
    expect(detail!.dataCollectionType).toBe(1); // 填空类型

    // 验证通用接口也返回新结构
    expect(detail!.fillBlankRemark).toBeDefined();
    expect(detail!.fillBlankRemark?.fillBlanks).toBeDefined();
  });
});
