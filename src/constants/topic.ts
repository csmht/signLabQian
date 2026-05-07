export const TOPIC_TYPE = {
  SINGLE_CHOICE: 1,
  MULTIPLE_CHOICE: 2,
  TRUE_FALSE: 3,
  FILL_BLANK: 4,
  SHORT_ANSWER: 5,
} as const

export type TopicType = typeof TOPIC_TYPE[keyof typeof TOPIC_TYPE]

export const TOPIC_TYPE_MAP: Record<number, string> = {
  1: "单选题",
  2: "多选题",
  3: "判断题",
  4: "填空题",
  5: "简答题",
}

export const TOPIC_TYPE_OPTIONS: Array<{ label: string; value: number }> = [
  { label: "单选题", value: 1 },
  { label: "多选题", value: 2 },
  { label: "判断题", value: 3 },
  { label: "填空题", value: 4 },
  { label: "简答题", value: 5 },
]

export const TOPIC_TYPE_SEVERITY_MAP: Record<
  number,
  "success" | "info" | "warn" | "contrast"
> = {
  1: "success",
  2: "info",
  3: "warn",
  4: "contrast",
  5: "contrast",
}

export const CHOICE_LABEL_START_CHAR_CODE = 65
export const DEFAULT_CHOICES_COUNT = 4
export const MAX_CHOICES_COUNT = 8

export function getTopicTypeName(type?: number): string {
  if (!type) return "-"
  return TOPIC_TYPE_MAP[type] || "未知"
}

export function getTopicTypeSeverity(
  type?: number,
): "success" | "info" | "warn" | "contrast" | undefined {
  if (!type) return undefined
  return TOPIC_TYPE_SEVERITY_MAP[type]
}

export const TAG_TYPE = {
  SUBJECT: "1",
  DIFFICULTY: "2",
  TOPIC: "3",
  CUSTOM: "4",
} as const

export type TagType = typeof TAG_TYPE[keyof typeof TAG_TYPE]

export const TAG_TYPE_MAP: Record<string, string> = {
  "1": "学科标签",
  "2": "难度标签",
  "3": "题型标签",
  "4": "自定义标签",
}

export function getTagTypeName(type?: string): string {
  if (!type) return "-"
  return TAG_TYPE_MAP[type] || "未知"
}

export function getTagSeverity(type?: string): 'success' | 'warn' | 'contrast' | undefined {
  const severityMap: Record<string, 'success' | 'warn' | 'contrast'> = {
    '1': 'success', '2': 'warn', '4': 'contrast',
  }
  return severityMap[type || '']
}
