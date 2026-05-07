export const SUBMISSION_STATUS = {
  NOT_GRADED: 0,
  TEACHER_GRADED: 1,
  SYSTEM_GRADED: 2,
} as const

export type SubmissionStatus = typeof SUBMISSION_STATUS[keyof typeof SUBMISSION_STATUS]

export const SUBMISSION_STATUS_TEXT_MAP: Record<number, string> = {
  [SUBMISSION_STATUS.NOT_GRADED]: '未评分',
  [SUBMISSION_STATUS.TEACHER_GRADED]: '人工评分',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: '系统评分',
}

export const SUBMISSION_STATUS_SEVERITY_MAP: Record<
  number,
  'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'
> = {
  [SUBMISSION_STATUS.NOT_GRADED]: 'secondary',
  [SUBMISSION_STATUS.TEACHER_GRADED]: 'info',
  [SUBMISSION_STATUS.SYSTEM_GRADED]: 'success',
}
