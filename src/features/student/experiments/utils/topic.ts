/**
 * 学生端题目工具函数
 */

import { TOPIC_TYPE } from '../constants/topic'
import type { TopicItem1 } from '@/core/api/generated'
import {
  getTopicAnswerDisplayText as getAnswerDisplayText,
  getTrueFalseDisplayText,
  isValidMultipleChoiceAnswer,
  isValidSingleChoiceAnswer,
  isValidTrueFalseAnswer,
  normalizeAnswerForSubmission,
  normalizeTrueFalseAnswer,
  parseMultipleChoiceAnswer,
  parseTopicChoices,
  formatMultipleChoiceAnswer,
} from '@/features/shared/utils/topicAnswer'

export type { ParsedTopicChoice as ParsedChoice } from '@/features/shared/utils/topicAnswer'
export {
  getAnswerDisplayText,
  getTrueFalseDisplayText,
  normalizeTrueFalseAnswer,
  parseMultipleChoiceAnswer,
  parseTopicChoices,
}

/**
 * 解析已提交答案 JSON
 * answer 是 JSON 字符串格式: {"题目ID": "答案", ...}
 */
export function parseSubmittedAnswer(answer?: string): Record<string, string> {
  if (!answer) return {}

  try {
    return JSON.parse(answer) as Record<string, string>
  } catch {
    return {}
  }
}

/**
 * 验证答案有效性
 * @param topicType 题目类型
 * @param answer 答案内容
 * @returns 是否有效
 */
export function validateAnswer(topicType: number, answer: string): boolean {
  if (!answer || answer.trim() === '') return false

  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE:
      return isValidSingleChoiceAnswer(answer)

    case TOPIC_TYPE.TRUE_FALSE:
      return isValidTrueFalseAnswer(answer)

    case TOPIC_TYPE.MULTIPLE_CHOICE:
      return isValidMultipleChoiceAnswer(answer)

    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER:
      // 填空/简答: 只要有内容即可
      return answer.trim().length > 0

    default:
      return false
  }
}

/**
 * 多选答案排序并格式化
 * 将 ["B", "A", "C"] 转换为 "A-B-C"
 */
export function sortMultipleChoiceAnswer(answers: string[]): string {
  return formatMultipleChoiceAnswer(answers)
}

/**
 * 获取题目的默认答案
 */
export function getDefaultAnswer(topicType: number): string {
  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE:
    case TOPIC_TYPE.TRUE_FALSE:
    case TOPIC_TYPE.MULTIPLE_CHOICE:
      return ''
    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER:
      return ''
    default:
      return ''
  }
}

/**
 * 构建答案提交数据
 * 将答案对象转换为 API 所需格式
 */
export function buildAnswersPayload(
  topics: TopicItem1[],
  answers: Record<number, string>
): Record<string, string> {
  const payload: Record<string, string> = {}
  const topicTypeMap = new Map(
    topics
      .filter(topic => topic.id !== undefined)
      .map(topic => [topic.id!, topic.type ?? 0] as const)
  )

  for (const [topicId, answer] of Object.entries(answers)) {
    if (answer !== undefined && answer !== null) {
      payload[topicId] = normalizeAnswerForSubmission(topicTypeMap.get(Number(topicId)) ?? 0, answer)
    }
  }

  return payload
}

/**
 * 检查是否所有必答题目都已作答
 */
export function checkAllRequiredAnswered(
  topics: TopicItem1[],
  answers: Record<number, string>
): boolean {
  return topics.every(topic => {
    const topicId = topic.id
    if (!topicId) return true

    const answer = answers[topicId]
    return validateAnswer(topic.type ?? 0, answer ?? '')
  })
}

