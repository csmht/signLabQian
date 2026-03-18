/**
 * 签到管理相关常量
 */

/**
 * API 端点
 */
export const ATTENDANCE_API_ENDPOINTS = {
  base: '/api/teacher/attendance',
} as const

/**
 * 签到状态常量
 */
export const ATTENDANCE_STATUS = {
  NORMAL: 1, // 正常签到
  MAKEUP: 2, // 补签
  LATE: 3, // 迟到
  CROSS_CLASS: 4, // 跨班签到
} as const

/**
 * 签到状态选项
 */
export const ATTENDANCE_STATUS_OPTIONS = [
  { label: '正常签到', value: ATTENDANCE_STATUS.NORMAL, severity: 'success' },
  { label: '补签', value: ATTENDANCE_STATUS.MAKEUP, severity: 'info' },
  { label: '迟到', value: ATTENDANCE_STATUS.LATE, severity: 'warning' },
  { label: '跨班签到', value: ATTENDANCE_STATUS.CROSS_CLASS, severity: 'secondary' },
]

/**
 * 未签到状态选项（只允许设置为补签或请假）
 */
export const NOT_ATTENDANCE_STATUS_OPTIONS = [
  { label: '补签', value: ATTENDANCE_STATUS.MAKEUP, severity: 'info' },
]

