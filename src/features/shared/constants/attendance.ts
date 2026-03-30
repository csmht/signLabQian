/**
 * 签到状态常量
 * 0-未签到，1-正常，2-补签，3-迟到，4-跨班签到
 */

/**
 * 签到状态类型
 */
export type AttendanceStatus = 0 | 1 | 2 | 3 | 4

/**
 * 签到状态值
 */
export const ATTENDANCE_STATUS = {
  NOT_CHECKED_IN: 0, // 未签到
  NORMAL: 1, // 正常
  MAKEUP: 2, // 补签
  LATE: 3, // 迟到
  CROSS_CLASS: 4, // 跨班签到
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
  0: 'danger',
  1: 'success',
  2: 'info',
  3: 'warn',
  4: 'secondary',
}

/**
 * 签到状态选项（用于显示所有状态）
 */
export const ATTENDANCE_STATUS_OPTIONS = [
  { label: '未签到', value: ATTENDANCE_STATUS.NOT_CHECKED_IN, severity: 'danger' },
  { label: '正常', value: ATTENDANCE_STATUS.NORMAL, severity: 'success' },
  { label: '补签', value: ATTENDANCE_STATUS.MAKEUP, severity: 'info' },
  { label: '迟到', value: ATTENDANCE_STATUS.LATE, severity: 'warn' },
  { label: '跨班签到', value: ATTENDANCE_STATUS.CROSS_CLASS, severity: 'secondary' },
] as const

/**
 * 未签到状态选项（只允许设置为补签）
 */
export const NOT_ATTENDANCE_STATUS_OPTIONS = [
  { label: '补签', value: ATTENDANCE_STATUS.MAKEUP, severity: 'info' },
] as const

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

/**
 * 获取签到状态选项
 */
export function getAttendanceStatus(status: number | undefined) {
  return ATTENDANCE_STATUS_OPTIONS.find((opt) => opt.value === status)
}
