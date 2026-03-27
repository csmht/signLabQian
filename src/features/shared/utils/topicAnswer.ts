import type { TopicChoice } from '@/core/api/generated'
import { TOPIC_TYPE } from '@/features/shared/constants/topic'

export interface ParsedTopicChoice {
  label: string
  content: string
}

export const ANSWER_FORMAT_ERROR_TEXT = '答案格式错误'

const SINGLE_CHOICE_ANSWER_PATTERN = /^[A-Z]$/
const TRUE_FALSE_ANSWERS = new Set(['正确', '错误'])

/**
 * 解析题目选项，兼容数组和 JSON 字符串两种来源。
 */
export function parseTopicChoices(choices?: string | TopicChoice[]): ParsedTopicChoice[] {
  if (!choices) return []

  if (Array.isArray(choices)) {
    return choices
      .filter(choice => choice.optionKey && choice.optionContent)
      .map(choice => ({
        label: choice.optionKey!,
        content: choice.optionContent!.trim(),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }

  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, content]) => ({
        label,
        content: content.trim(),
      }))
      .filter(choice => choice.content)
  } catch {
    return []
  }
}

export function isValidSingleChoiceAnswer(answer?: string): boolean {
  return SINGLE_CHOICE_ANSWER_PATTERN.test(answer?.trim() ?? '')
}

export function isValidMultipleChoiceAnswer(answer?: string): boolean {
  const rawAnswer = answer?.trim()
  if (!rawAnswer) return false

  const labels = rawAnswer.split('-')
  if (labels.some(label => !SINGLE_CHOICE_ANSWER_PATTERN.test(label))) {
    return false
  }

  if (new Set(labels).size !== labels.length) {
    return false
  }

  const sortedLabels = [...labels].sort((a, b) => a.localeCompare(b))
  return labels.every((label, index) => label === sortedLabels[index])
}

export function parseMultipleChoiceAnswer(answer?: string): string[] {
  if (!isValidMultipleChoiceAnswer(answer)) {
    return []
  }

  return answer!.trim().split('-')
}

export function formatMultipleChoiceAnswer(answers: string[]): string {
  if (!answers || answers.length === 0) return ''

  const normalizedLabels = [...new Set(
    answers
      .map(answer => answer.trim().toUpperCase())
      .filter(answer => SINGLE_CHOICE_ANSWER_PATTERN.test(answer))
  )].sort((a, b) => a.localeCompare(b))

  return normalizedLabels.join('-')
}

export function isValidTrueFalseAnswer(answer?: string): boolean {
  return TRUE_FALSE_ANSWERS.has(answer?.trim() ?? '')
}

/**
 * 标准化判断题答案到接口契约值。
 */
export function normalizeTrueFalseAnswer(answer?: string): string {
  return isValidTrueFalseAnswer(answer) ? answer!.trim() : ''
}

export function getTrueFalseDisplayText(answer?: string): string {
  const rawAnswer = answer?.trim()
  if (!rawAnswer) {
    return ''
  }

  return isValidTrueFalseAnswer(rawAnswer) ? rawAnswer : ANSWER_FORMAT_ERROR_TEXT
}

export function normalizeAnswerForSubmission(topicType: number, answer?: string): string {
  const rawAnswer = answer ?? ''

  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE:
      if (!rawAnswer.trim()) return ''
      if (!isValidSingleChoiceAnswer(rawAnswer)) {
        throw new Error('单选题答案格式错误')
      }
      return rawAnswer.trim()

    case TOPIC_TYPE.MULTIPLE_CHOICE:
      if (!rawAnswer.trim()) return ''
      if (!isValidMultipleChoiceAnswer(rawAnswer)) {
        throw new Error('多选题答案格式错误')
      }
      return rawAnswer.trim()

    case TOPIC_TYPE.TRUE_FALSE:
      if (!rawAnswer.trim()) return ''
      if (!isValidTrueFalseAnswer(rawAnswer)) {
        throw new Error('判断题答案格式错误')
      }
      return rawAnswer.trim()

    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER:
      return rawAnswer

    default:
      return rawAnswer
  }
}

export function getTopicAnswerDisplayText(
  topicType: number,
  answer: string,
  choices?: string | TopicChoice[]
): string {
  if (!answer) return '-'

  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE: {
      if (!isValidSingleChoiceAnswer(answer)) {
        return ANSWER_FORMAT_ERROR_TEXT
      }

      const parsedChoices = parseTopicChoices(choices)
      const normalizedAnswer = answer.trim()
      const choice = parsedChoices.find(item => item.label === normalizedAnswer)

      return choice ? `${normalizedAnswer}. ${choice.content}` : normalizedAnswer
    }

    case TOPIC_TYPE.MULTIPLE_CHOICE: {
      if (!isValidMultipleChoiceAnswer(answer)) {
        return ANSWER_FORMAT_ERROR_TEXT
      }

      const parsedChoices = parseTopicChoices(choices)
      return parseMultipleChoiceAnswer(answer)
        .map(label => {
          const choice = parsedChoices.find(item => item.label === label)
          return choice ? `${label}. ${choice.content}` : label
        })
        .join('；')
    }

    case TOPIC_TYPE.TRUE_FALSE:
      return getTrueFalseDisplayText(answer)

    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER:
      return answer

    default:
      return answer
  }
}
