/**
 * 用户角色权限常量
 */

/**
 * 角色类型
 */
export type RoleType = 'admin' | 'teacher' | 'student'

/**
 * 角色常量
 */
export const ROLE = {
  /** 管理员 */
  ADMIN: 'admin' as RoleType,
  /** 教师 */
  TEACHER: 'teacher' as RoleType,
  /** 学生 */
  STUDENT: 'student' as RoleType,
} as const

/**
 * 角色名称映射（用于显示）
 */
export const ROLE_NAMES: Record<RoleType, string> = {
  admin: '管理员',
  teacher: '教师',
  student: '学生',
} as const

/**
 * 角色描述
 */
export const ROLE_DESCRIPTIONS: Record<RoleType, string> = {
  admin: '系统管理员，拥有所有权限',
  teacher: '教师，可以管理课程、班级和实验',
  student: '学生，可以查看课程和提交实验',
} as const
