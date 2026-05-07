export type RoleType = 'admin' | 'teacher' | 'student'

export const ROLE = {
  ADMIN: 'admin' as RoleType,
  TEACHER: 'teacher' as RoleType,
  STUDENT: 'student' as RoleType,
} as const

export const ROLE_NAMES: Record<RoleType, string> = {
  admin: '管理员',
  teacher: '教师',
  student: '学生',
} as const
