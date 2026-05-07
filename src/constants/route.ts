import type { UserRole, TeacherRoute, StudentRoute, PublicRoute, RoutePath } from '@/core/types/route'

export const ROLE_PATH_PREFIXES = {
  teacher: '/teacher',
  student: '/student',
  admin: '/admin'
} as const satisfies Record<UserRole, string>

export const ROLE_HOME_PATHS = {
  teacher: '/teacher/overview/' as TeacherRoute,
  student: '/student' as StudentRoute,
  admin: '/teacher/overview/' as TeacherRoute,
} as const satisfies Record<UserRole, RoutePath>

export const PUBLIC_PATHS = [
  '/',
  '/login',
] as const satisfies PublicRoute[]
