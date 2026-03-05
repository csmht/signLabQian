import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'
import {
  SUBMISSION_STATUS_TEXT,
  SUBMISSION_STATUS_SEVERITY,
  SUBMISSION_STATUS,
} from '../constants/status'

/**
 * 获取提交状态文本
 * @param status - 提交状态（从 API 派生）
 * @returns 状态文本
 */
export function getSubmissionStatusText(
  status?: StudentProcedureSubmissionResponse['isGraded']
): string {
  if (status === undefined || status === null) {
    return SUBMISSION_STATUS_TEXT[SUBMISSION_STATUS.NOT_GRADED]
  }
  return SUBMISSION_STATUS_TEXT[status as keyof typeof SUBMISSION_STATUS_TEXT] || '未知'
}

/**
 * 获取提交状态严重程度
 * @param status - 提交状态（从 API 派生）
 * @returns 状态严重程度
 */
export function getSubmissionStatusSeverity(
  status?: StudentProcedureSubmissionResponse['isGraded']
): 'success' | 'info' | 'warning' | 'danger' {
  if (status === undefined || status === null) {
    return SUBMISSION_STATUS_SEVERITY[SUBMISSION_STATUS.NOT_GRADED]
  }
  return (
    SUBMISSION_STATUS_SEVERITY[status as keyof typeof SUBMISSION_STATUS_SEVERITY] || 'info'
  )
}

/**
 * 判断提交是否已批改（包括人工评分和系统评分）
 * @param status - 提交状态
 */
export function isSubmissionGraded(
  status: StudentProcedureSubmissionResponse['isGraded']
): boolean {
  return status !== undefined && status !== SUBMISSION_STATUS.NOT_GRADED
}

/**
 * 计算完成进度
 * @param submissions - 提交列表
 * @returns 已完成数 / 总数
 */
export function calculateProgress(
  submissions: StudentProcedureSubmissionResponse[]
): { completed: number; total: number } {
  const total = submissions.length
  const completed = submissions.filter((s) => isSubmissionGraded(s.isGraded)).length
  return { completed, total }
}
