/**
 * 课堂小测时间限制相关工具
 */

/**
 * 不限时时提交给后端的分钟数（1 年）
 */
export const CLASSROOM_QUIZ_UNLIMITED_MINUTES = 365 * 24 * 60

/**
 * 是否为不限时课堂小测
 */
export function isClassroomQuizUnlimited(
  quizTimeLimit?: number | null
): boolean {
  return typeof quizTimeLimit === 'number'
    && quizTimeLimit >= CLASSROOM_QUIZ_UNLIMITED_MINUTES
}

/**
 * 是否存在实际时间限制
 */
export function hasClassroomQuizTimeLimit(
  quizTimeLimit?: number | null
): boolean {
  return typeof quizTimeLimit === 'number'
    && quizTimeLimit > 0
    && !isClassroomQuizUnlimited(quizTimeLimit)
}

/**
 * 格式化课堂小测时间限制文本
 */
export function formatClassroomQuizTimeLimit(
  quizTimeLimit?: number | null
): string {
  if (isClassroomQuizUnlimited(quizTimeLimit)) {
    return '不限时'
  }

  if (typeof quizTimeLimit !== 'number' || quizTimeLimit < 1) {
    return '-'
  }

  return `${quizTimeLimit} 分钟`
}
