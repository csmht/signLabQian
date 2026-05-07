import type { TopicChoice, TopicStatistics } from '@/core/api/generated'
import { getTopicAnswerDisplayText } from '@/utils/topic'
import { TIME_UNITS } from '@/constants/procedure'

export const CLASSROOM_QUIZ_UNLIMITED_MINUTES = 365 * 24 * 60

export function isClassroomQuizUnlimited(quizTimeLimit?: number | null): boolean {
  return typeof quizTimeLimit === 'number' && quizTimeLimit >= CLASSROOM_QUIZ_UNLIMITED_MINUTES
}

export function hasClassroomQuizTimeLimit(quizTimeLimit?: number | null): boolean {
  return typeof quizTimeLimit === 'number' && quizTimeLimit > 0 && !isClassroomQuizUnlimited(quizTimeLimit)
}

export function formatClassroomQuizTimeLimit(quizTimeLimit?: number | null): string {
  if (isClassroomQuizUnlimited(quizTimeLimit)) return '不限时'
  if (typeof quizTimeLimit !== 'number' || quizTimeLimit < 1) return '-'
  return `${quizTimeLimit} 分钟`
}

export function formatQuizPercent(value?: number | null): string {
  if (value === undefined || value === null) return '0%'
  return `${value}%`
}

export function formatQuizScore(value?: number | null, fallback = '0.0'): string {
  if (value === undefined || value === null) return fallback
  return value.toFixed(1)
}

export function getQuizStatusText(status?: number): string {
  switch (status) {
    case 0: return '未开始'
    case 1: return '进行中'
    case 2: return '已结束'
    default: return '未知'
  }
}

export function getQuizStatusColor(status?: number): string {
  switch (status) {
    case 0: return 'text-slate-500'
    case 1: return 'text-blue-600'
    case 2: return 'text-green-600'
    default: return 'text-slate-400'
  }
}

export function getQuizTopicTypeText(type?: number): string {
  switch (type) {
    case 1: return '单选题'
    case 2: return '多选题'
    case 3: return '判断题'
    case 4: return '填空题'
    case 5: return '简答题'
    default: return '未知'
  }
}

export function isChoiceTopic(type?: number): boolean {
  return type === 1 || type === 2
}

export function getQuizTopicChoices(topic?: TopicStatistics | null): TopicChoice[] {
  return topic?.choices ?? []
}

export function formatQuizTopicAnswer(type?: number, answer?: string | null, choices?: TopicChoice[]): string {
  if (!answer?.trim()) return '-'
  return getTopicAnswerDisplayText(type ?? 0, answer.trim(), choices)
}

export function stripHtml(html?: string): string {
  if (!html) return ''
  if (typeof document === 'undefined') return html.replace(/<[^>]*>/g, '')
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

export interface QuizKeyComponents {
  studentId: number
  classExperimentId: number
  procedureId: number
  startTimestamp: number
}

export class TimedQuizKeyGenerator {
  private static readonly KEY_VERSION = 1
  private static readonly KEY_PREFIX = 'TQK'

  static generateKey(studentId: number, classExperimentId: number, procedureId: number, startTimestamp: number = Date.now()): string {
    const payload = {
      v: this.KEY_VERSION, s: studentId, c: classExperimentId, p: procedureId, t: startTimestamp,
      h: this.calculateHash(studentId, classExperimentId, procedureId, startTimestamp),
    }
    return `${this.KEY_PREFIX}${btoa(JSON.stringify(payload))}`
  }

  static parseKey(key: string): QuizKeyComponents | null {
    try {
      if (!key.startsWith(this.KEY_PREFIX)) return null
      const payload = JSON.parse(atob(key.slice(this.KEY_PREFIX.length)))
      if (payload.v !== this.KEY_VERSION) return null
      if (typeof payload.s !== 'number' || typeof payload.c !== 'number' || typeof payload.p !== 'number' || typeof payload.t !== 'number') return null
      if (payload.h !== this.calculateHash(payload.s, payload.c, payload.p, payload.t)) return null
      return { studentId: payload.s, classExperimentId: payload.c, procedureId: payload.p, startTimestamp: payload.t }
    } catch { return null }
  }

  static validateKey(key: string, expectedStudentId: number, expectedClassExperimentId: number, expectedProcedureId: number, timeLimitMinutes?: number): boolean {
    const components = this.parseKey(key)
    if (!components) return false
    if (components.studentId !== expectedStudentId || components.classExperimentId !== expectedClassExperimentId || components.procedureId !== expectedProcedureId) return false
    if (timeLimitMinutes !== undefined) {
      const elapsedMinutes = (Date.now() - components.startTimestamp) / TIME_UNITS.MINUTE_TO_MS
      if (elapsedMinutes > timeLimitMinutes) return false
    }
    return true
  }

  static isExpired(key: string, timeLimitMinutes: number): boolean {
    const components = this.parseKey(key)
    if (!components) return true
    return (Date.now() - components.startTimestamp) / TIME_UNITS.MINUTE_TO_MS > timeLimitMinutes
  }

  static getRemainingMinutes(key: string, timeLimitMinutes: number): number {
    const components = this.parseKey(key)
    if (!components) return 0
    const remaining = timeLimitMinutes - (Date.now() - components.startTimestamp) / TIME_UNITS.MINUTE_TO_MS
    return Math.max(0, Math.floor(remaining))
  }

  private static calculateHash(studentId: number, classExperimentId: number, procedureId: number, timestamp: number): number {
    return (studentId ^ classExperimentId ^ procedureId ^ Math.floor(timestamp / 1000)) & 0xffffffff
  }
}
