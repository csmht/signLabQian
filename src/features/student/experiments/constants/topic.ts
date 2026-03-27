/**
 * 学生端题目相关常量
 * 题目类型定义复用共享常量，避免 teacher/student 双份真相源。
 */

export {
  TOPIC_TYPE,
  TOPIC_TYPE_MAP,
  TOPIC_TYPE_OPTIONS,
  TOPIC_TYPE_SEVERITY_MAP,
  CHOICE_LABEL_START_CHAR_CODE,
  DEFAULT_CHOICES_COUNT,
  MAX_CHOICES_COUNT,
  getTopicTypeName,
  getTopicTypeSeverity,
} from '@/features/shared/constants/topic'

export type { TopicType } from '@/features/shared/constants/topic'

/**
 * 答案格式提示
 * 帮助学生理解不同题型的答案格式
 */
export const ANSWER_FORMAT_HINT = {
  1: '请选择一个选项',
  2: '可选择多个选项，答案以 A-B-C 格式提交',
  3: '请选择正确或错误',
  4: '请填写答案内容',
  5: '请输入详细的文字回答',
} as const

/**
 * 选项标签 A-H
 */
export const CHOICE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const

/**
 * 判断题选项
 */
export const TRUE_FALSE_OPTIONS = [
  { label: '正确', value: '正确' },
  { label: '错误', value: '错误' },
] as const
