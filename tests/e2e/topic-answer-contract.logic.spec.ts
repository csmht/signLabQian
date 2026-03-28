import { expect, test } from "@playwright/test";
import { TOPIC_TYPE } from "../../src/features/shared/constants/topic";
import {
  ANSWER_FORMAT_ERROR_TEXT,
  formatMultipleChoiceAnswer,
  getTopicAnswerDisplayText,
  isValidMultipleChoiceAnswer,
  isValidSingleChoiceAnswer,
  isValidTrueFalseAnswer,
  normalizeAnswerForSubmission,
} from "../../src/features/shared/utils/topicAnswer";
import { validateAnswer } from "../../src/features/student/experiments/utils/topic";
import {
  buildTopicFormState,
  buildTopicSubmitPayload,
} from "../../src/features/teacher/topic/utils/topicForm";

const requiredTagGroups = {
  subject: [1],
  difficulty: [2],
  custom: [],
};

test.describe("topic answer contract", () => {
  test("strictly validates latest answer formats", () => {
    expect(isValidSingleChoiceAnswer("A")).toBe(true);
    expect(isValidSingleChoiceAnswer("AB")).toBe(false);

    expect(isValidMultipleChoiceAnswer("A-B-C")).toBe(true);
    expect(isValidMultipleChoiceAnswer("A-C")).toBe(true);
    expect(isValidMultipleChoiceAnswer("ABC")).toBe(false);
    expect(isValidMultipleChoiceAnswer("C-A")).toBe(false);
    expect(isValidMultipleChoiceAnswer("A-A")).toBe(false);

    expect(isValidTrueFalseAnswer("正确")).toBe(true);
    expect(isValidTrueFalseAnswer("错误")).toBe(true);
    expect(isValidTrueFalseAnswer("T")).toBe(false);
    expect(isValidTrueFalseAnswer("F")).toBe(false);

    expect(validateAnswer(TOPIC_TYPE.SINGLE_CHOICE, "A")).toBe(true);
    expect(validateAnswer(TOPIC_TYPE.SINGLE_CHOICE, "AB")).toBe(false);
    expect(validateAnswer(TOPIC_TYPE.MULTIPLE_CHOICE, "A-B")).toBe(true);
    expect(validateAnswer(TOPIC_TYPE.MULTIPLE_CHOICE, "AB")).toBe(false);
    expect(validateAnswer(TOPIC_TYPE.TRUE_FALSE, "正确")).toBe(true);
    expect(validateAnswer(TOPIC_TYPE.TRUE_FALSE, "T")).toBe(false);
  });

  test("submits only latest contract values", () => {
    expect(formatMultipleChoiceAnswer(["C", "A", "B", "A"])).toBe("A-B-C");
    expect(normalizeAnswerForSubmission(TOPIC_TYPE.SINGLE_CHOICE, "A")).toBe("A");
    expect(normalizeAnswerForSubmission(TOPIC_TYPE.MULTIPLE_CHOICE, "A-C")).toBe("A-C");
    expect(normalizeAnswerForSubmission(TOPIC_TYPE.TRUE_FALSE, "正确")).toBe("正确");

    expect(() => normalizeAnswerForSubmission(TOPIC_TYPE.MULTIPLE_CHOICE, "ABC")).toThrow("多选题答案格式错误");
    expect(() => normalizeAnswerForSubmission(TOPIC_TYPE.TRUE_FALSE, "T")).toThrow("判断题答案格式错误");
  });

  test("reports display errors for malformed answers", () => {
    const choices = [
      { optionKey: "A", optionContent: "选项A" },
      { optionKey: "B", optionContent: "选项B" },
      { optionKey: "C", optionContent: "选项C" },
    ];

    expect(getTopicAnswerDisplayText(TOPIC_TYPE.SINGLE_CHOICE, "A", choices)).toBe("A. 选项A");
    expect(getTopicAnswerDisplayText(TOPIC_TYPE.MULTIPLE_CHOICE, "A-C", choices)).toBe("A. 选项A；C. 选项C");
    expect(getTopicAnswerDisplayText(TOPIC_TYPE.TRUE_FALSE, "正确")).toBe("正确");
    expect(getTopicAnswerDisplayText(TOPIC_TYPE.MULTIPLE_CHOICE, "ABC", choices)).toBe(ANSWER_FORMAT_ERROR_TEXT);
    expect(getTopicAnswerDisplayText(TOPIC_TYPE.TRUE_FALSE, "T")).toBe(ANSWER_FORMAT_ERROR_TEXT);
  });

  test("teacher topic form rejects legacy true-false values and emits latest payload", () => {
    expect(() =>
      buildTopicFormState({
        type: TOPIC_TYPE.TRUE_FALSE,
        content: "判断题",
        correctAnswer: "T",
      })
    ).toThrow("题目正确答案格式错误");

    const multipleResult = buildTopicSubmitPayload({
      type: TOPIC_TYPE.MULTIPLE_CHOICE,
      content: "多选题",
      correctAnswer: "",
      showChoices: true,
      choiceList: ["选项A", "选项B", "选项C"],
      selectedChoices: ["C", "A"],
      tagGroups: requiredTagGroups,
    });

    expect(multipleResult.payload?.correctAnswer).toBe("A-C");

    const trueFalseResult = buildTopicSubmitPayload({
      type: TOPIC_TYPE.TRUE_FALSE,
      content: "判断题",
      correctAnswer: "正确",
      showChoices: false,
      choiceList: [],
      selectedChoices: [],
      tagGroups: requiredTagGroups,
    });

    expect(trueFalseResult.payload?.correctAnswer).toBe("正确");

    const invalidTrueFalseResult = buildTopicSubmitPayload({
      type: TOPIC_TYPE.TRUE_FALSE,
      content: "判断题",
      correctAnswer: "T",
      showChoices: false,
      choiceList: [],
      selectedChoices: [],
      tagGroups: requiredTagGroups,
    });

    expect(invalidTrueFalseResult).toEqual({ error: "ANSWER_FORMAT_INVALID" });
  });
});
