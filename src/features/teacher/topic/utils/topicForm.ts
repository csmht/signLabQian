import { TAG_TYPE, TOPIC_TYPE } from "@/features/teacher/topic/constants"
import {
  formatMultipleChoiceAnswer,
  parseMultipleChoiceAnswer as parseSharedMultipleChoiceAnswer,
  isValidMultipleChoiceAnswer,
  isValidSingleChoiceAnswer,
  isValidTrueFalseAnswer,
} from "@/features/shared/utils/topicAnswer"

const DEFAULT_CHOICE_LIST = ["", "", "", ""] as const

export interface TopicTagRef {
  tagId?: number
  tagType?: string
}

export interface TopicFormSource {
  type?: number
  content?: string
  choices?: string
  correctAnswer?: string
  tags?: TopicTagRef[]
}

export interface TopicTagGroups {
  subject: number[]
  difficulty: number[]
  custom: number[]
}

export interface TopicSubmitPayload {
  type?: number
  content?: string
  choices?: string
  correctAnswer?: string
  tagIds?: number[]
}

export type TopicSubmitValidationError =
  | "TYPE_REQUIRED"
  | "CONTENT_REQUIRED"
  | "MIN_OPTIONS"
  | "ANSWER_SELECTION_REQUIRED"
  | "ANSWER_FORMAT_INVALID"
  | "ANSWER_INPUT_REQUIRED"
  | "SUBJECT_TAG_REQUIRED"
  | "DIFFICULTY_TAG_REQUIRED"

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
  requireType?: boolean
  type?: number
  content?: string
  correctAnswer?: string
  showChoices: boolean
  choiceList: string[]
  selectedChoices: string[]
  tagGroups: TopicTagGroups
}

export function createEmptyChoiceList(): string[] {
  return [...DEFAULT_CHOICE_LIST]
}

export function normalizeChoiceValue(choice: string): string {
  return choice.trim()
}

export function getValidChoiceList(choiceList: string[]): string[] {
  return choiceList
    .map(normalizeChoiceValue)
    .filter((choice) => choice.length > 0)
}

export function getChoiceListSignature(choiceList: string[]): string {
  return JSON.stringify(getValidChoiceList(choiceList))
}

export function parseChoiceList(choices?: string): string[] {
  if (!choices) {
    return createEmptyChoiceList()
  }

  try {
    const parsed = JSON.parse(choices) as Record<string, string>
    return Object.entries(parsed)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, content]) => content)
  } catch {
    return createEmptyChoiceList()
  }
}

export function parseMultipleChoiceAnswer(type?: number, correctAnswer?: string): string[] {
  if (type !== TOPIC_TYPE.MULTIPLE_CHOICE) {
    return []
  }
  return parseSharedMultipleChoiceAnswer(correctAnswer)
}

function validateSourceCorrectAnswer(type?: number, correctAnswer?: string) {
  const rawAnswer = correctAnswer?.trim()
  if (!rawAnswer) {
    return
  }

  if (type === TOPIC_TYPE.SINGLE_CHOICE && !isValidSingleChoiceAnswer(rawAnswer)) {
    throw new Error('题目正确答案格式错误')
  }

  if (type === TOPIC_TYPE.MULTIPLE_CHOICE && !isValidMultipleChoiceAnswer(rawAnswer)) {
    throw new Error('题目正确答案格式错误')
  }

  if (type === TOPIC_TYPE.TRUE_FALSE && !isValidTrueFalseAnswer(rawAnswer)) {
    throw new Error('题目正确答案格式错误')
  }
}

export function splitTagGroups(tags?: TopicTagRef[]): TopicTagGroups {
  const groups: TopicTagGroups = {
    subject: [],
    difficulty: [],
    custom: [],
  }

  tags?.forEach((tag) => {
    if (!tag.tagId) {
      return
    }
    if (tag.tagType === TAG_TYPE.SUBJECT) {
      groups.subject.push(tag.tagId)
      return
    }
    if (tag.tagType === TAG_TYPE.DIFFICULTY) {
      groups.difficulty.push(tag.tagId)
      return
    }
    if (tag.tagType === TAG_TYPE.CUSTOM) {
      groups.custom.push(tag.tagId)
    }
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

export function buildTopicFormState(source: TopicFormSource): {
  formData: TopicSubmitPayload
  choiceList: string[]
  selectedChoices: string[]
  tagGroups: TopicTagGroups
} {
  validateSourceCorrectAnswer(source.type, source.correctAnswer)

  return {
    formData: {
      type: source.type,
      content: source.content,
      choices: source.choices,
      correctAnswer: source.correctAnswer?.trim(),
      tagIds: extractTagIds(source.tags),
    },
    choiceList: parseChoiceList(source.choices),
    selectedChoices: parseMultipleChoiceAnswer(source.type, source.correctAnswer),
    tagGroups: splitTagGroups(source.tags),
  }
}

export function buildTopicSubmitPayload(
  input: BuildTopicSubmitPayloadInput
): { payload?: TopicSubmitPayload; error?: TopicSubmitValidationError } {
  if (input.requireType !== false && input.type === undefined) {
    return { error: "TYPE_REQUIRED" }
  }

  if (!input.content?.trim()) {
    return { error: "CONTENT_REQUIRED" }
  }

  let choices: string | undefined
  let correctAnswer: string | undefined

  if (input.showChoices) {
    const validOptions = getValidChoiceList(input.choiceList)
    if (validOptions.length < 2) {
      return { error: "MIN_OPTIONS" }
    }
    const validChoiceLabels = validOptions.map((_, index) => String.fromCharCode(65 + index))

    const choiceMap: Record<string, string> = {}
    validOptions.forEach((content, index) => {
      const label = String.fromCharCode(65 + index)
      choiceMap[label] = content
    })
    choices = JSON.stringify(choiceMap)

    if (input.type === TOPIC_TYPE.MULTIPLE_CHOICE) {
      const answer = Array.from(new Set(input.selectedChoices))
        .filter((label) => validChoiceLabels.includes(label))
      const normalizedAnswer = formatMultipleChoiceAnswer(answer)
      if (!normalizedAnswer) {
        return { error: "ANSWER_SELECTION_REQUIRED" }
      }
      correctAnswer = normalizedAnswer
    } else {
      const answer = input.correctAnswer?.trim()
      if (!answer || !validChoiceLabels.includes(answer)) {
        return { error: "ANSWER_SELECTION_REQUIRED" }
      }
      correctAnswer = answer
    }
  } else {
    if (!input.correctAnswer?.trim()) {
      return { error: "ANSWER_INPUT_REQUIRED" }
    }
    choices = undefined

    if (input.type === TOPIC_TYPE.TRUE_FALSE) {
      const answer = input.correctAnswer.trim()
      if (!isValidTrueFalseAnswer(answer)) {
        return { error: "ANSWER_FORMAT_INVALID" }
      }
      correctAnswer = answer
    } else {
      correctAnswer = input.correctAnswer
    }
  }

  if (input.tagGroups.subject.length === 0) {
    return { error: "SUBJECT_TAG_REQUIRED" }
  }

  if (input.tagGroups.difficulty.length === 0) {
    return { error: "DIFFICULTY_TAG_REQUIRED" }
  }

  return {
    payload: {
      type: input.type,
      content: input.content,
      choices,
      correctAnswer,
      tagIds: mergeTagGroups(input.tagGroups),
    },
  }
}
