import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'
import { SUBMISSION_STATUS_TEXT_MAP, SUBMISSION_STATUS_SEVERITY_MAP } from '@/constants/submission'
import { SUBMISSION_STATUS_TEXT, SUBMISSION_STATUS_SEVERITY, SUBMISSION_STATUS } from '@/constants/student/status'

type SubmissionWithGradeStatus = StudentProcedureSubmissionResponse & {
  isGrade?: number
}

export function getSubmissionGradeStatus(
  submission: StudentProcedureSubmissionResponse | SubmissionWithGradeStatus
): number | undefined {
  const normalizedSubmission = submission as SubmissionWithGradeStatus
  return normalizedSubmission.isGraded ?? normalizedSubmission.isGrade
}

export function getTeacherSubmissionStatusText(status?: number): string {
  return SUBMISSION_STATUS_TEXT_MAP[status ?? 0] || '未知'
}

export function getTeacherSubmissionStatusSeverity(
  status?: number
): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
  return SUBMISSION_STATUS_SEVERITY_MAP[status ?? 0] || 'secondary'
}

export function getStudentSubmissionStatusText(
  status?: StudentProcedureSubmissionResponse['isGraded']
): string {
  if (status === undefined || status === null) {
    return SUBMISSION_STATUS_TEXT[SUBMISSION_STATUS.NOT_GRADED]
  }
  return SUBMISSION_STATUS_TEXT[status as keyof typeof SUBMISSION_STATUS_TEXT] || '未知'
}

export function getStudentSubmissionStatusSeverity(
  status?: StudentProcedureSubmissionResponse['isGraded']
): 'success' | 'info' | 'warn' | 'danger' {
  if (status === undefined || status === null) {
    return SUBMISSION_STATUS_SEVERITY[SUBMISSION_STATUS.NOT_GRADED]
  }
  return SUBMISSION_STATUS_SEVERITY[status as keyof typeof SUBMISSION_STATUS_SEVERITY] || 'info'
}

export function isSubmissionGraded(
  status: StudentProcedureSubmissionResponse['isGraded']
): boolean {
  return status !== undefined && status !== SUBMISSION_STATUS.NOT_GRADED
}

export function calculateProgress(
  submissions: StudentProcedureSubmissionResponse[]
): { completed: number; total: number } {
  const total = submissions.length
  const completed = submissions.filter((s) => isSubmissionGraded(s.isGraded)).length
  return { completed, total }
}
