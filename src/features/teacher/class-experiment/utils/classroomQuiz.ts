import type { TopicChoice, TopicStatistics } from '@/core/api/generated'
import { getTopicAnswerDisplayText } from '@/features/shared/utils/topicAnswer'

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

export function formatQuizTopicAnswer(
  type?: number,
  answer?: string | null,
  choices?: TopicChoice[]
): string {
  if (!answer?.trim()) {
    return '-'
  }

  return getTopicAnswerDisplayText(type ?? 0, answer.trim(), choices)
}

export function stripHtml(html?: string): string {
  if (!html) return ''

  if (typeof document === 'undefined') {
    return html.replace(/<[^>]*>/g, '')
  }

  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}
