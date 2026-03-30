/**
 * 签到状态常量
 */

/**
 * 签到状态类型
 */
export type AttendanceStatus = 0 | 1 | 2 | 3 | 4

/**
 * 签到状态值
 */
export const ATTENDANCE_STATUS = {
  NOT_CHECKED: 0,
  NORMAL: 1,
  MAKEUP: 2,
  LATE: 3,
  CROSS_CLASS: 4,
} as const satisfies Record<string, AttendanceStatus>

/**
 * 签到状态文本映射
 */
export const ATTENDANCE_STATUS_TEXT: Record<AttendanceStatus, string> = {
  0: '未签到',
  1: '正常',
  2: '补签',
  3: '迟到',
  4: '跨班签到',
}

/**
 * 签到状态严重程度映射
 */
export const ATTENDANCE_STATUS_SEVERITY: Record<
  AttendanceStatus,
  'success' | 'info' | 'warn' | 'danger' | 'secondary'
> = {
  0: 'secondary',
  1: 'success',
  2: 'info',
  3: 'warn',
  4: 'danger',
}

/**
 * 获取签到状态文本
 */
export function getAttendanceStatusText(status?: number): string {
  if (status === undefined) return '未知'
  return ATTENDANCE_STATUS_TEXT[status as AttendanceStatus] || '未知'
}

/**
 * 获取签到状态严重程度
 */
export function getAttendanceStatusSeverity(
  status?: number
): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
  if (status === undefined) return 'info'
  return ATTENDANCE_STATUS_SEVERITY[status as AttendanceStatus] || 'info'
}
