export type AttendanceStatus = 0 | 1 | 2 | 3 | 4

export const ATTENDANCE_STATUS = {
  NOT_CHECKED_IN: 0,
  NORMAL: 1,
  MAKEUP: 2,
  LATE: 3,
  CROSS_CLASS: 4,
} as const satisfies Record<string, AttendanceStatus>

export const ATTENDANCE_STATUS_TEXT: Record<AttendanceStatus, string> = {
  0: '未签到',
  1: '正常',
  2: '补签',
  3: '迟到',
  4: '跨班签到',
}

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

export const ATTENDANCE_STATUS_OPTIONS = [
  { label: '未签到', value: ATTENDANCE_STATUS.NOT_CHECKED_IN, severity: 'danger' },
  { label: '正常', value: ATTENDANCE_STATUS.NORMAL, severity: 'success' },
  { label: '补签', value: ATTENDANCE_STATUS.MAKEUP, severity: 'info' },
  { label: '迟到', value: ATTENDANCE_STATUS.LATE, severity: 'warn' },
  { label: '跨班签到', value: ATTENDANCE_STATUS.CROSS_CLASS, severity: 'secondary' },
] as const

export function getAttendanceStatusText(status?: number): string {
  if (status === undefined) return '未知'
  return ATTENDANCE_STATUS_TEXT[status as AttendanceStatus] || '未知'
}

export function getAttendanceStatusSeverity(
  status?: number
): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
  if (status === undefined) return 'info'
  return ATTENDANCE_STATUS_SEVERITY[status as AttendanceStatus] || 'info'
}

export function getAttendanceStatus(status: number | undefined) {
  return ATTENDANCE_STATUS_OPTIONS.find((opt) => opt.value === status)
}
