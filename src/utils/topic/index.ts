import type { TopicChoice, TopicItem } from '@/core/api/generated'
import { TOPIC_TYPE, TAG_TYPE } from '@/constants/topic'

export { getTagTypeName, getTagSeverity } from '@/constants/topic'

export interface ParsedTopicChoice {
  label: string
  content: string
}

export const ANSWER_FORMAT_ERROR_TEXT = '答案格式错误'

const SINGLE_CHOICE_ANSWER_PATTERN = /^[A-Z]$/
const TRUE_FALSE_ANSWERS = new Set(['正确', '错误'])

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
      .map(([label, content]) => ({ label, content: content.trim() }))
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
  if (labels.some(label => !SINGLE_CHOICE_ANSWER_PATTERN.test(label))) return false
  if (new Set(labels).size !== labels.length) return false
  const sortedLabels = [...labels].sort((a, b) => a.localeCompare(b))
  return labels.every((label, index) => label === sortedLabels[index])
}

export function parseMultipleChoiceAnswer(answer?: string): string[] {
  if (!isValidMultipleChoiceAnswer(answer)) return []
  return answer!.trim().split('-')
}

export function formatMultipleChoiceAnswer(answers: string[]): string {
  if (!answers || answers.length === 0) return ''
  const normalizedLabels = [...new Set(
    answers.map(answer => answer.trim().toUpperCase()).filter(answer => SINGLE_CHOICE_ANSWER_PATTERN.test(answer))
  )].sort((a, b) => a.localeCompare(b))
  return normalizedLabels.join('-')
}

export function isValidTrueFalseAnswer(answer?: string): boolean {
  return TRUE_FALSE_ANSWERS.has(answer?.trim() ?? '')
}

export function normalizeTrueFalseAnswer(answer?: string): string {
  return isValidTrueFalseAnswer(answer) ? answer!.trim() : ''
}

export function getTrueFalseDisplayText(answer?: string): string {
  const rawAnswer = answer?.trim()
  if (!rawAnswer) return ''
  return isValidTrueFalseAnswer(rawAnswer) ? rawAnswer : ANSWER_FORMAT_ERROR_TEXT
}

export function normalizeAnswerForSubmission(topicType: number, answer?: string): string {
  const rawAnswer = answer ?? ''
  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE:
      if (!rawAnswer.trim()) return ''
      if (!isValidSingleChoiceAnswer(rawAnswer)) throw new Error('单选题答案格式错误')
      return rawAnswer.trim()
    case TOPIC_TYPE.MULTIPLE_CHOICE:
      if (!rawAnswer.trim()) return ''
      if (!isValidMultipleChoiceAnswer(rawAnswer)) throw new Error('多选题答案格式错误')
      return rawAnswer.trim()
    case TOPIC_TYPE.TRUE_FALSE:
      if (!rawAnswer.trim()) return ''
      if (!isValidTrueFalseAnswer(rawAnswer)) throw new Error('判断题答案格式错误')
      return rawAnswer.trim()
    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER:
      return rawAnswer
    default:
      return rawAnswer
  }
}

export function getTopicAnswerDisplayText(
  topicType: number, answer: string, choices?: string | TopicChoice[]
): string {
  if (!answer) return '-'
  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE: {
      if (!isValidSingleChoiceAnswer(answer)) return ANSWER_FORMAT_ERROR_TEXT
      const parsedChoices = parseTopicChoices(choices)
      const normalizedAnswer = answer.trim()
      const choice = parsedChoices.find(item => item.label === normalizedAnswer)
      return choice ? `${normalizedAnswer}. ${choice.content}` : normalizedAnswer
    }
    case TOPIC_TYPE.MULTIPLE_CHOICE: {
      if (!isValidMultipleChoiceAnswer(answer)) return ANSWER_FORMAT_ERROR_TEXT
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

export function getChoiceItems(choices?: string): ParsedTopicChoice[] {
  if (!choices) return []
  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([label, content]) => ({ label, content }))
  } catch {
    return []
  }
}

const DEFAULT_CHOICE_LIST = ["", "", "", ""] as const

export interface TopicTagRef { tagId?: number; tagType?: string }
export interface TopicFormSource {
  type?: number; content?: string; choices?: string; correctAnswer?: string; tags?: TopicTagRef[]
}
export interface TopicTagGroups { subject: number[]; difficulty: number[]; custom: number[] }
export interface TopicSubmitPayload {
  type?: number; content?: string; choices?: string; correctAnswer?: string; tagIds?: number[]
}
export type TopicSubmitValidationError =
  | "TYPE_REQUIRED" | "CONTENT_REQUIRED" | "MIN_OPTIONS" | "ANSWER_SELECTION_REQUIRED"
  | "ANSWER_FORMAT_INVALID" | "ANSWER_INPUT_REQUIRED" | "SUBJECT_TAG_REQUIRED" | "DIFFICULTY_TAG_REQUIRED"

export const TOPIC_SUBMIT_ERROR_MESSAGES: Record<TopicSubmitValidationError, string> = {
  TYPE_REQUIRED: "请选择题目类型",
  CONTENT_REQUIRED: "请输入题目内容",
  MIN_OPTIONS: "请至少填写2个选项",
  ANSWER_SELECTION_REQUIRED: "请选择正确答案",
  ANSWER_FORMAT_INVALID: "答案格式不符合规范",
  ANSWER_INPUT_REQUIRED: "请输入正确答案",
  SUBJECT_TAG_REQUIRED: "请至少选择一个学科标签",
  DIFFICULTY_TAG_REQUIRED: "请至少选择一个难度标签",
}

interface BuildTopicSubmitPayloadInput {
  requireType?: boolean; type?: number; content?: string; correctAnswer?: string
  showChoices: boolean; choiceList: string[]; selectedChoices: string[]; tagGroups: TopicTagGroups
}

export function createEmptyChoiceList(): string[] { return [...DEFAULT_CHOICE_LIST] }
export function normalizeChoiceValue(choice: string): string { return choice.trim() }

export function getValidChoiceList(choiceList: string[]): string[] {
  return choiceList.map(normalizeChoiceValue).filter((choice) => choice.length > 0)
}

export function getChoiceListSignature(choiceList: string[]): string {
  return JSON.stringify(getValidChoiceList(choiceList))
}

export function parseChoiceList(choices?: string): string[] {
  if (!choices) return createEmptyChoiceList()
  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed).sort(([a], [b]) => a.localeCompare(b)).map(([, content]) => content)
  } catch {
    return createEmptyChoiceList()
  }
}

export function parseTopicMultipleChoiceAnswer(type?: number, correctAnswer?: string): string[] {
  if (type !== TOPIC_TYPE.MULTIPLE_CHOICE) return []
  return parseMultipleChoiceAnswer(correctAnswer)
}

function validateSourceCorrectAnswer(type?: number, correctAnswer?: string) {
  const rawAnswer = correctAnswer?.trim()
  if (!rawAnswer) return
  if (type === TOPIC_TYPE.SINGLE_CHOICE && !isValidSingleChoiceAnswer(rawAnswer)) throw new Error('题目正确答案格式错误')
  if (type === TOPIC_TYPE.MULTIPLE_CHOICE && !isValidMultipleChoiceAnswer(rawAnswer)) throw new Error('题目正确答案格式错误')
  if (type === TOPIC_TYPE.TRUE_FALSE && !isValidTrueFalseAnswer(rawAnswer)) throw new Error('题目正确答案格式错误')
}

export function splitTagGroups(tags?: TopicTagRef[]): TopicTagGroups {
  const groups: TopicTagGroups = { subject: [], difficulty: [], custom: [] }
  tags?.forEach((tag) => {
    if (!tag.tagId) return
    if (tag.tagType === TAG_TYPE.SUBJECT) { groups.subject.push(tag.tagId); return }
    if (tag.tagType === TAG_TYPE.DIFFICULTY) { groups.difficulty.push(tag.tagId); return }
    if (tag.tagType === TAG_TYPE.CUSTOM) groups.custom.push(tag.tagId)
  })
  return groups
}

export function mergeTagGroups(tagGroups: TopicTagGroups): number[] {
  return [...tagGroups.subject, ...tagGroups.difficulty, ...tagGroups.custom]
}

export function extractTagIds(tags?: TopicTagRef[]): number[] | undefined {
  const tagIds = tags?.map((tag) => tag.tagId).filter((tagId): tagId is number => Boolean(tagId))
  return tagIds?.length ? tagIds : undefined
}

export function buildTopicFormState(source: TopicFormSource) {
  validateSourceCorrectAnswer(source.type, source.correctAnswer)
  return {
    formData: {
      type: source.type, content: source.content, choices: source.choices,
      correctAnswer: source.correctAnswer?.trim(), tagIds: extractTagIds(source.tags),
    },
    choiceList: parseChoiceList(source.choices),
    selectedChoices: parseTopicMultipleChoiceAnswer(source.type, source.correctAnswer),
    tagGroups: splitTagGroups(source.tags),
  }
}

export function buildTopicSubmitPayload(input: BuildTopicSubmitPayloadInput): { payload?: TopicSubmitPayload; error?: TopicSubmitValidationError } {
  if (input.requireType !== false && input.type === undefined) return { error: "TYPE_REQUIRED" }
  if (!input.content?.trim()) return { error: "CONTENT_REQUIRED" }

  let choices: string | undefined
  let correctAnswer: string | undefined

  if (input.showChoices) {
    const validOptions = getValidChoiceList(input.choiceList)
    if (validOptions.length < 2) return { error: "MIN_OPTIONS" }
    const validChoiceLabels = validOptions.map((_, index) => String.fromCharCode(65 + index))
    const choiceMap: Record<string, string> = {}
    validOptions.forEach((content, index) => { choiceMap[String.fromCharCode(65 + index)] = content })
    choices = JSON.stringify(choiceMap)

    if (input.type === TOPIC_TYPE.MULTIPLE_CHOICE) {
      const answer = Array.from(new Set(input.selectedChoices)).filter((label) => validChoiceLabels.includes(label))
      const normalizedAnswer = formatMultipleChoiceAnswer(answer)
      if (!normalizedAnswer) return { error: "ANSWER_SELECTION_REQUIRED" }
      correctAnswer = normalizedAnswer
    } else {
      const answer = input.correctAnswer?.trim()
      if (!answer || !validChoiceLabels.includes(answer)) return { error: "ANSWER_SELECTION_REQUIRED" }
      correctAnswer = answer
    }
  } else {
    if (!input.correctAnswer?.trim()) return { error: "ANSWER_INPUT_REQUIRED" }
    choices = undefined
    if (input.type === TOPIC_TYPE.TRUE_FALSE) {
      const answer = input.correctAnswer.trim()
      if (!isValidTrueFalseAnswer(answer)) return { error: "ANSWER_FORMAT_INVALID" }
      correctAnswer = answer
    } else {
      correctAnswer = input.correctAnswer
    }
  }

  if (input.tagGroups.subject.length === 0) return { error: "SUBJECT_TAG_REQUIRED" }
  if (input.tagGroups.difficulty.length === 0) return { error: "DIFFICULTY_TAG_REQUIRED" }

  return { payload: { type: input.type, content: input.content, choices, correctAnswer, tagIds: mergeTagGroups(input.tagGroups) } }
}

export function formatChoices(choices?: string): string[] {
  if (!choices) return []
  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed).sort(([a], [b]) => a.localeCompare(b)).map(([label, content]) => `${label}: ${content}`)
  } catch { return [] }
}

export function formatCorrectAnswer(answer?: string, type?: number): string {
  if (!answer) return '-'
  if (type === 3) return getTrueFalseDisplayText(answer) || '-'
  if (type === 2) return isValidMultipleChoiceAnswer(answer) ? formatMultipleChoiceAnswer(answer.split('-')) : ANSWER_FORMAT_ERROR_TEXT
  if (type === 1) return isValidSingleChoiceAnswer(answer) ? answer.trim() : ANSWER_FORMAT_ERROR_TEXT
  return answer
}

export function getChoiceLabel(index: number): string {
  return String.fromCharCode(65 + index)
}

export function parseSubmittedAnswer(answer?: string): Record<string, string> {
  if (!answer) return {}
  try { return JSON.parse(answer) as Record<string, string> } catch { return {} }
}

export function validateAnswer(topicType: number, answer: string): boolean {
  if (!answer || answer.trim() === '') return false
  switch (topicType) {
    case TOPIC_TYPE.SINGLE_CHOICE: return isValidSingleChoiceAnswer(answer)
    case TOPIC_TYPE.TRUE_FALSE: return isValidTrueFalseAnswer(answer)
    case TOPIC_TYPE.MULTIPLE_CHOICE: return isValidMultipleChoiceAnswer(answer)
    case TOPIC_TYPE.FILL_BLANK:
    case TOPIC_TYPE.SHORT_ANSWER: return answer.trim().length > 0
    default: return false
  }
}

export function sortMultipleChoiceAnswer(answers: string[]): string {
  return formatMultipleChoiceAnswer(answers)
}

export function getDefaultAnswer(_topicType: number): string {
  return ''
}

export function buildAnswersPayload(topics: TopicItem[], answers: Record<number, string>): Record<string, string> {
  const payload: Record<string, string> = {}
  const topicTypeMap = new Map(
    topics.filter(topic => topic.id !== undefined).map(topic => [topic.id!, topic.type ?? 0] as const)
  )
  for (const [topicId, answer] of Object.entries(answers)) {
    if (answer !== undefined && answer !== null) {
      payload[topicId] = normalizeAnswerForSubmission(topicTypeMap.get(Number(topicId)) ?? 0, answer)
    }
  }
  return payload
}

export function checkAllRequiredAnswered(topics: TopicItem[], answers: Record<number, string>): boolean {
  return topics.every(topic => {
    const topicId = topic.id
    if (!topicId) return true
    const answer = answers[topicId]
    return validateAnswer(topic.type ?? 0, answer ?? '')
  })
}
