import type { Router, RouteLocationRaw } from 'vue-router'
import { clearAuthSession } from '@/core/api/authSession'
import { UserManager } from '@/core/entity/UserManager'
import { TokenManager } from '@/core/entity/TokenManager'
import type { UserRole, PublicRoute } from '@/core/types/route'
import { ROLE_PATH_PREFIXES, ROLE_HOME_PATHS, PUBLIC_PATHS } from '@/constants/route'
import type { RoleType } from '@/constants/role'
import { ROLE, ROLE_NAMES } from '@/constants/role'

export function getRole(token?: string): RoleType | null {
  const role = TokenManager.getPayloadField('role', token)
  if (!role) return null
  if (role === ROLE.ADMIN || role === ROLE.TEACHER || role === ROLE.STUDENT) return role
  return null
}

export function getRoleName(): string | null {
  const role = getRole()
  if (!role) return null
  return ROLE_NAMES[role]
}

export function isRole(role: RoleType): boolean {
  return getRole() === role
}

export function isAdmin(): boolean {
  return isRole(ROLE.ADMIN)
}

export function isTeacher(): boolean {
  return isRole(ROLE.TEACHER)
}

export function isStudent(): boolean {
  return isRole(ROLE.STUDENT)
}

function isPublicPath(path: string): path is PublicRoute {
  return PUBLIC_PATHS.some(publicPath => path === publicPath || path.startsWith(publicPath + '/'))
}

function getRoleForPath(path: string): UserRole[] | null {
  if (path.startsWith(ROLE_PATH_PREFIXES.teacher)) return ['teacher', 'admin']
  if (path.startsWith(ROLE_PATH_PREFIXES.student)) return ['student']
  return null
}

export function getHomePathForRole(role: UserRole): RouteLocationRaw {
  return ROLE_HOME_PATHS[role]
}

export function setupRouteGuards(router: Router): void {
  router.beforeEach((to, _from, next) => {
    const path = to.path

    if (isPublicPath(path)) {
      next()
      return
    }

    const hasToken = TokenManager.hasToken()
    const isTokenValid = TokenManager.isValid()

    if (!hasToken || !isTokenValid) {
      clearAuthSession()
      next({
        name: '/login' as PublicRoute,
        query: to.path !== '/login' ? { redirect: to.fullPath } : undefined,
      })
      return
    }

    const requiredRole = getRoleForPath(path)
    if (!requiredRole) {
      next()
      return
    }

    const userRole = UserManager.getRole() as UserRole | undefined
    if (!userRole) {
      clearAuthSession()
      next({
        name: '/login' as PublicRoute,
        query: { redirect: to.fullPath },
      })
      return
    }

    if (!requiredRole.includes(userRole)) {
      const homePath = getHomePathForRole(userRole)
      next(homePath)
      return
    }

    next()
  })
}
