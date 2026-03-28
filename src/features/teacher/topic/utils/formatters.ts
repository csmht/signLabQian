import type { TopicDetailResponse } from "@/core/api/generated"
import {
  ANSWER_FORMAT_ERROR_TEXT,
  formatMultipleChoiceAnswer,
  getTrueFalseDisplayText,
  isValidMultipleChoiceAnswer,
  isValidSingleChoiceAnswer,
} from "@/features/shared/utils/topicAnswer"

/**
 * 格式化选项内容
 * 输入: JSON 字符串 '{"A":"选项A","B":"选项B"}'
 * 输出: ["A: 选项A", "B: 选项B"]
 */
export function formatChoices(choices?: string): string[] {
  if (!choices) return []

  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, content]) => `${label}: ${content}`)
  } catch {
    return []
  }
}

/**
 * 格式化标签列表
 * 提取所有标签名称，用逗号分隔
 */
export function formatTagNames(topic?: TopicDetailResponse): string {
  if (!topic?.tags || topic.tags.length === 0) return "-"
  return topic.tags.map((tag) => tag.tagName || "").filter(Boolean).join("、")
}

/**
 * 根据标签类型筛选标签
 */
export function filterTagsByType(tags?: Array<{ tagType?: string }>, targetType?: string) {
  if (!tags) return []
  if (!targetType) return tags
  return tags.filter((tag) => tag.tagType === targetType)
}

/**
 * 格式化正确答案显示
 *
 * @param answer - 正确答案字符串
 * @param type - 题目类型（1:单选, 2:多选, 3:判断）
 * @returns 格式化后的答案字符串
 */
export function formatCorrectAnswer(answer?: string, type?: number): string {
  if (!answer) return '-'

  if (type === 3) {
    return getTrueFalseDisplayText(answer) || '-'
  }

  if (type === 2) {
    return isValidMultipleChoiceAnswer(answer)
      ? formatMultipleChoiceAnswer(answer.split('-'))
      : ANSWER_FORMAT_ERROR_TEXT
  }

  if (type === 1) {
    return isValidSingleChoiceAnswer(answer) ? answer.trim() : ANSWER_FORMAT_ERROR_TEXT
  }

  return answer
}

/**
 * 获取选项标签
 *
 * 根据索引生成选项标签（A, B, C...）
 *
 * @param index - 选项索引（从 0 开始）
 * @returns 选项标签字符串
 *
 * @example
 * getChoiceLabel(0) // "A"
 * getChoiceLabel(1) // "B"
 * getChoiceLabel(2) // "C"
 */
export function getChoiceLabel(index: number): string {
  return String.fromCharCode(65 + index) // A, B, C, ...
}
