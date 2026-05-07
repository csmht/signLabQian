import type { ExperimentStatus } from '@/features/teacher/experiment/types'

export const EXPERIMENT_STATUS_OPTIONS: Array<{
  label: string
  value: ExperimentStatus
  severity: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'
}> = [
  { label: '草稿', value: 'draft', severity: 'secondary' },
  { label: '已发布', value: 'published', severity: 'success' },
  { label: '已截止', value: 'closed', severity: 'info' },
]
