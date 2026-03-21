import { expect, test } from "@playwright/test";
import { TOPIC_TYPE } from "../../src/features/shared/constants/topic";
import {
  buildTopicSubmitPayload,
  getChoiceListSignature,
  getValidChoiceList,
} from "../../src/features/teacher/topic/utils/topicForm";

const requiredTagGroups = {
  subject: [1],
  difficulty: [2],
  custom: [],
};

test.describe("topic form logic", () => {
  test("rejects whitespace-only choices", () => {
    const result = buildTopicSubmitPayload({
      type: TOPIC_TYPE.SINGLE_CHOICE,
      content: "测试题目",
      correctAnswer: "A",
      showChoices: true,
      choiceList: ["   ", "\t", "", "有效选项"],
      selectedChoices: [],
      tagGroups: requiredTagGroups,
    });

    expect(result).toEqual({ error: "MIN_OPTIONS" });
  });

  test("rejects answers outside current valid option labels", () => {
    const result = buildTopicSubmitPayload({
      type: TOPIC_TYPE.SINGLE_CHOICE,
      content: "测试题目",
      correctAnswer: "C",
      showChoices: true,
      choiceList: ["选项A", "", "选项B"],
      selectedChoices: [],
      tagGroups: requiredTagGroups,
    });

    expect(result).toEqual({ error: "ANSWER_SELECTION_REQUIRED" });
  });

  test("normalizes valid choices and invalidates stale answers after option changes", () => {
    const previousSignature = getChoiceListSignature(["选项A", "选项B", "选项C"]);
    const nextChoiceList = ["选项A", "选项C", "   "];

    expect(getValidChoiceList(nextChoiceList)).toEqual(["选项A", "选项C"]);
    expect(getChoiceListSignature(nextChoiceList)).not.toBe(previousSignature);

    const result = buildTopicSubmitPayload({
      type: TOPIC_TYPE.MULTIPLE_CHOICE,
      content: "测试题目",
      correctAnswer: "",
      showChoices: true,
      choiceList: nextChoiceList,
      selectedChoices: ["C"],
      tagGroups: requiredTagGroups,
    });

    expect(result).toEqual({ error: "ANSWER_SELECTION_REQUIRED" });
  });
});
