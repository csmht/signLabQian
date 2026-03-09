import { TokenManager } from '@/core/entity/TokenManager'
import type { RoleType } from '../constants'
import { ROLE, ROLE_NAMES } from '../constants'

/**
 * 从 token 中获取用户角色
 * @param token - JWT token 字符串，默认使用当前存储的 token
 * @returns 用户角色，token 无效时返回 null
 *
 * @example
 * const role = getRole() // 从当前 token 获取角色
 *
 * @example
 * const role = getRole(someToken) // 从指定 token 获取角色
 */
export function getRole(token?: string): RoleType | null {
  const role = TokenManager.getPayloadField('role', token)

  if (!role) {
    return null
  }

  // 验证角色类型
  if (role === ROLE.ADMIN || role === ROLE.TEACHER || role === ROLE.STUDENT) {
    return role
  }

  return null
}

/**
 * 从当前 token 获取用户角色名称（中文）
 * @returns 角色名称，token 无效时返回 null
 */
export function getRoleName(): string | null {
  const role = getRole()
  if (!role) return null

  return ROLE_NAMES[role]
}

/**
 * 判断当前用户是否为指定角色
 * @param role - 要判断的角色
 * @returns true 表示是指定角色
 */
export function isRole(role: RoleType): boolean {
  return getRole() === role
}

/**
 * 判断当前用户是否为管理员
 */
export function isAdmin(): boolean {
  return isRole(ROLE.ADMIN)
}

/**
 * 判断当前用户是否为教师
 */
export function isTeacher(): boolean {
  return isRole(ROLE.TEACHER)
}

/**
 * 判断当前用户是否为学生
 */
export function isStudent(): boolean {
  return isRole(ROLE.STUDENT)
}
