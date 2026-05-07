import type { RouteLocationRaw } from 'vue-router'

export const STUDENT_ROUTE_HIERARCHY: Record<string, (params: Record<string, string>, query: Record<string, string>) => RouteLocationRaw | null> = {
  '/student/experiment-steps/:stepId': (_params, query) => ({
    path: `/student/experiments/${query.experimentId}`,
    query: {
      courseId: query.courseId,
    },
  }),

  '/student/experiments/:experimentId': (_params, query) => ({
    path: `/student/courses/${query.courseId}`,
  }),

  '/student/classroom-quiz': (_params, query) => {
    if (query.experimentId && query.courseId) {
      return {
        path: `/student/experiments/${query.experimentId}`,
        query: { courseId: query.courseId },
      }
    }
    if (query.classExperimentId) {
      return null
    }
    return null
  },

  '/student/classroom-quiz/history': (_params, query) => ({
    path: '/student/classroom-quiz',
    query: {
      classExperimentId: query.classExperimentId,
      classCode: query.classCode,
      experimentId: query.experimentId,
      courseId: query.courseId,
    },
  }),

  '/student/courses/:courseId': () => ({
    path: '/student',
  }),

  '/student/profile/attendance': () => ({
    path: '/student/profile',
  }),

  '/student/profile/grades': () => ({
    path: '/student/profile',
  }),

  '/student/profile/about': () => ({
    path: '/student/profile',
  }),

  '/student/profile/settings': () => ({
    path: '/student/profile',
  }),

  '/student/profile/password': () => ({
    path: '/student/profile/settings',
  }),

  '/student/profile': () => ({
    path: '/student',
  }),
}

export const ROUTES_WITHOUT_BACK_BUTTON = [
  '/student',
  '/student/',
  '/student/profile',
]

function matchRoutePattern(path: string): string | null {
  if (STUDENT_ROUTE_HIERARCHY[path]) {
    return path
  }

  for (const pattern of Object.keys(STUDENT_ROUTE_HIERARCHY)) {
    const patternParts = pattern.split('/')
    const pathParts = path.split('/')

    if (patternParts.length !== pathParts.length) {
      continue
    }

    let matches = true
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i]!.startsWith(':')) {
        continue
      }
      if (patternParts[i] !== pathParts[i]) {
        matches = false
        break
      }
    }

    if (matches) {
      return pattern
    }
  }

  return null
}

export function getParentRoute(
  currentPath: string,
  params: Record<string, string> = {},
  query: Record<string, string> = {}
): RouteLocationRaw | null {
  const pattern = matchRoutePattern(currentPath)

  if (!pattern) {
    return null
  }

  const getParent = STUDENT_ROUTE_HIERARCHY[pattern]
  if (!getParent) {
    return null
  }

  return getParent(params, query)
}

export function shouldShowBackButton(currentPath: string): boolean {
  if (ROUTES_WITHOUT_BACK_BUTTON.includes(currentPath)) {
    return false
  }

  const pattern = matchRoutePattern(currentPath)
  return pattern !== null
}
