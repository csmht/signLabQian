/**
 * 提交状态常量
 * API 定义：0-未评分，1-教师人工评分，2-系统自动评分
 */

/**
 * 提交状态枚举
 */
export const SUBMISSION_STATUS = {
  /** 未评分 */
  NOT_GRADED: 0,
  /** 教师人工评分 */
  TEACHER_GRADED: 1,
  /** 系统自动评分 */
  SYSTEM_GRADED: 2,
} as const

/**
 * 提交状态文本映射
 */
export const SUBMISSION_STATUS_TEXT_MAP: Record<number, string> = {
  [SUBMISSION_STATUS.NOT_GRADED]: '未评分',
  [SUBMISSION_STATUS.TEACHER_GRADED]: '人工评分',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: '系统评分',
} as const

/**
 * 提交状态严重程度映射
 */
export const SUBMISSION_STATUS_SEVERITY_MAP: Record<
  number,
  'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'
> = {
  [SUBMISSION_STATUS.NOT_GRADED]: 'secondary',
  [SUBMISSION_STATUS.TEACHER_GRADED]: 'info',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: 'success',
} as const
