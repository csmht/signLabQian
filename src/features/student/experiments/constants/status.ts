import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'

/**
 * 提交状态常量
 * API 定义：0-未评分，1-教师人工评分，2-系统自动评分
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
 * 提交状态类型
 */
export type SubmissionStatus = typeof SUBMISSION_STATUS[keyof typeof SUBMISSION_STATUS]

/**
 * 提交状态文本映射
 */
export const SUBMISSION_STATUS_TEXT: Record<SubmissionStatus, string> = {
  [SUBMISSION_STATUS.NOT_GRADED]: '未评分',
  [SUBMISSION_STATUS.TEACHER_GRADED]: '人工评分',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: '系统评分',
}

/**
 * 提交状态严重程度映射
 */
export const SUBMISSION_STATUS_SEVERITY: Record<
  SubmissionStatus,
  'success' | 'info' | 'warning' | 'danger'
> = {
  [SUBMISSION_STATUS.NOT_GRADED]: 'info',
  [SUBMISSION_STATUS.TEACHER_GRADED]: 'info',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: 'success',
}

/**
 * 从 API 类型派生的提交状态
 */
export type SubmissionStatusFromAPI = StudentProcedureSubmissionResponse['isGraded']

/**
 * 步骤状态常量
 */
export const STEP_STATUS = {
  /** 已完成 */
  COMPLETED: 'completed',
  /** 进行中 */
  IN_PROGRESS: 'in_progress',
  /** 不可访问（统一处理：未开始、已结束、前置未完成等） */
  INACCESSIBLE: 'inaccessible',
} as const

/**
 * 步骤状态类型
 */
export type StepStatus = typeof STEP_STATUS[keyof typeof STEP_STATUS]

/**
 * 步骤状态文本映射
 */
export const STEP_STATUS_TEXT: Record<StepStatus, string> = {
  [STEP_STATUS.COMPLETED]: '已完成',
  [STEP_STATUS.IN_PROGRESS]: '进行中',
  [STEP_STATUS.INACCESSIBLE]: '不可访问',
}

/**
 * 步骤状态严重程度映射
 */
export const STEP_STATUS_SEVERITY: Record<StepStatus, 'success' | 'info' | 'warning' | 'danger'> = {
  [STEP_STATUS.COMPLETED]: 'success',
  [STEP_STATUS.IN_PROGRESS]: 'warning',
  [STEP_STATUS.INACCESSIBLE]: 'danger',
}
