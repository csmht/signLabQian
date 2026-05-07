import type { FormFieldConfig } from '@/features/shared/types'

export const DATA_COLLECTION_TYPE = {
  KEY_DATA: 1,
  TABLE_DATA: 2,
  UPLOAD_ONLY: 3,
} as const

export const PROCEDURE_TYPE = {
  VIDEO: 1,
  DATA_COLLECTION: 2,
  TOPIC: 3,
  TIMED_QUIZ: 4,
} as const

export const PROCEDURE_TYPE_TEXT_MAP: Record<number, string> = {
  [PROCEDURE_TYPE.VIDEO]: '视频观看',
  [PROCEDURE_TYPE.DATA_COLLECTION]: '数据收集',
  [PROCEDURE_TYPE.TOPIC]: '话题讨论',
  [PROCEDURE_TYPE.TIMED_QUIZ]: '计时测验',
} as const

export type ProcedureType = typeof PROCEDURE_TYPE[keyof typeof PROCEDURE_TYPE]

export const PROCEDURE_TYPE_OPTIONS: Array<{
  label: string
  value: ProcedureType
  icon: string
  description: string
}> = [
  {
    label: '观看视频',
    value: PROCEDURE_TYPE.VIDEO,
    icon: 'pi pi-video',
    description: '学生观看指定视频内容',
  },
  {
    label: '数据收集',
    value: PROCEDURE_TYPE.DATA_COLLECTION,
    icon: 'pi pi-chart-bar',
    description: '学生按要求收集实验数据',
  },
  {
    label: '题库答题',
    value: PROCEDURE_TYPE.TOPIC,
    icon: 'pi pi-question',
    description: '从题库中抽取题目进行答题',
  },
]

export const DATA_COLLECTION_TYPE_OPTIONS = [
  {
    label: '关键数据',
    value: DATA_COLLECTION_TYPE.KEY_DATA,
    description: '采集关键实验数据，系统自动判分',
  },
  {
    label: '表格数据',
    value: DATA_COLLECTION_TYPE.TABLE_DATA,
    description: '采集表格形式数据，教师人工判分',
  },
  {
    label: '仅上传图片/文档',
    value: DATA_COLLECTION_TYPE.UPLOAD_ONLY,
    description: '只要求学生上传图片或文档，无需填写数据',
  },
]

export const DEFAULT_VALUES = {
  PROPORTION: 10,
  MIN_PROPORTION: 0,
  MAX_PROPORTION: 100,
  OFFSET_MINUTES: -365 * 24 * 60,
  DURATION_MINUTES: 2 * 60 * 24 * 365,
  QUIZ_TIME_LIMIT: 30,
} as const

export const TIME_LIMITS = {
  MIN_OFFSET_MINUTES: -10 * 365 * 24 * 60,
  MAX_OFFSET_MINUTES: 10 * 365 * 24 * 60,
  MIN_DURATION_MINUTES: 1,
  MAX_DURATION_MINUTES: 10 * 365 * 24 * 60,
  MIN_QUIZ_TIME_LIMIT: 1,
  MAX_QUIZ_TIME_LIMIT: 1440,
} as const

export const TIME_UNITS = {
  MINUTE_TO_MS: 60000,
  HOUR_TO_MINUTES: 60,
  DAY_TO_MINUTES: 1440,
} as const

export type TimeUnitUnit = 'minute' | 'hour' | 'day'

export const TIME_UNIT_OPTIONS: Array<{
  label: string
  value: TimeUnitUnit
  conversionFactor: number
}> = [
  { label: '分钟', value: 'minute', conversionFactor: 1 },
  { label: '小时', value: 'hour', conversionFactor: 60 },
  { label: '天', value: 'day', conversionFactor: 1440 },
]

export const DEFAULT_TIME_UNIT: TimeUnitUnit = 'minute'

export const PROCEDURE_BASE_FIELDS: FormFieldConfig[] = [
  {
    prop: 'remark',
    label: '步骤描述',
    type: 'textarea',
    placeholder: '请输入步骤描述',
    required: true,
    rules: [
      { required: true, message: '请输入步骤描述', trigger: 'blur' },
      { min: 2, max: 500, message: '长度在 2 到 500 个字符', trigger: 'blur' },
    ],
  },
  {
    prop: 'proportion',
    label: '分数占比(%)',
    type: 'number',
    placeholder: '请输入分数占比',
    required: true,
    rules: [
      { required: true, message: '请输入分数占比', trigger: 'blur' },
      { type: 'number', min: DEFAULT_VALUES.MIN_PROPORTION, max: DEFAULT_VALUES.MAX_PROPORTION, message: `占比在 ${DEFAULT_VALUES.MIN_PROPORTION}-${DEFAULT_VALUES.MAX_PROPORTION} 之间`, trigger: 'blur' },
    ],
  },
  {
    prop: 'isSkip',
    label: '是否可跳过',
    type: 'switch',
  },
]

export const FORM_PLACEHOLDERS = {
  JSON_FIELD: '{"字段1": "答案1", "字段2": "答案2"}',
  ROW_HEADERS: '行1,行2,行3',
  COLUMN_HEADERS: '列1,列2,列3',
  TOPIC_IDS: '如：1,2,3,4,5',
} as const

export const JSON_FIELD_PLACEHOLDER = FORM_PLACEHOLDERS.JSON_FIELD
export const ROW_HEADERS_PLACEHOLDER = FORM_PLACEHOLDERS.ROW_HEADERS
export const COLUMN_HEADERS_PLACEHOLDER = FORM_PLACEHOLDERS.COLUMN_HEADERS
export const TOPIC_IDS_PLACEHOLDER = FORM_PLACEHOLDERS.TOPIC_IDS

export const FORM_HINTS = {
  TOPIC_IDS: '用逗号分隔多个题目ID',
} as const

export const TOPIC_IDS_HINT = FORM_HINTS.TOPIC_IDS

export const VALIDATION_RULES = {
  MIN_TOPIC_NUMBER: 1,
} as const

export const MIN_TOPIC_NUMBER = VALIDATION_RULES.MIN_TOPIC_NUMBER
