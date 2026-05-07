export function getGradeSeverity(
  gradeNumeric?: number
): 'success' | 'info' | 'warn' | 'danger' {
  if (!gradeNumeric) return 'info'
  if (gradeNumeric >= 90) return 'success'
  if (gradeNumeric >= 80) return 'info'
  if (gradeNumeric >= 60) return 'warn'
  return 'danger'
}

export function getGradeLevel(gradeNumeric?: number): string {
  if (!gradeNumeric) return '-'
  if (gradeNumeric >= 90) return '优秀'
  if (gradeNumeric >= 80) return '良好'
  if (gradeNumeric >= 60) return '及格'
  return '不及格'
}
