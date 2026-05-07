import { SUBMISSION_STATUS } from '@/constants/submission'

export { SUBMISSION_STATUS }

export type SubmissionStatus = typeof SUBMISSION_STATUS[keyof typeof SUBMISSION_STATUS]

export const SUBMISSION_STATUS_TEXT: Record<SubmissionStatus, string> = {
  [SUBMISSION_STATUS.NOT_GRADED]: '未评分',
  [SUBMISSION_STATUS.TEACHER_GRADED]: '人工评分',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: '系统评分',
}

export const SUBMISSION_STATUS_SEVERITY: Record<
  SubmissionStatus,
  'success' | 'info' | 'warn' | 'danger'
> = {
  [SUBMISSION_STATUS.NOT_GRADED]: 'info',
  [SUBMISSION_STATUS.TEACHER_GRADED]: 'info',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: 'success',
}

export const STEP_STATUS = {
  COMPLETED: 'completed',
  IN_PROGRESS: 'in_progress',
  INACCESSIBLE: 'inaccessible',
} as const

export type StepStatus = typeof STEP_STATUS[keyof typeof STEP_STATUS]

export const STEP_STATUS_TEXT: Record<StepStatus, string> = {
  [STEP_STATUS.COMPLETED]: '已完成',
  [STEP_STATUS.IN_PROGRESS]: '进行中',
  [STEP_STATUS.INACCESSIBLE]: '不可访问',
}

export const STEP_STATUS_SEVERITY: Record<StepStatus, 'success' | 'info' | 'warn' | 'danger'> = {
  [STEP_STATUS.COMPLETED]: 'success',
  [STEP_STATUS.IN_PROGRESS]: 'warn',
  [STEP_STATUS.INACCESSIBLE]: 'danger',
}
