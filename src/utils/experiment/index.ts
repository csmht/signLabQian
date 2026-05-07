import dayjs from 'dayjs'
import type { ClassExperimentDetailResponse, DataCollectionDetail, FillBlankAnswer, TableCellAnswer } from '@/core/api/generated'
import type { StepTimeConfig } from '@/utils/procedure'
import { stepTimeValidation } from '@/utils/procedure'
import { PROCEDURE_TYPE_TEXT_MAP } from '@/constants/procedure'

export function getProcedureTypeText(type?: number): string {
  return PROCEDURE_TYPE_TEXT_MAP[type ?? 0] || '未知类型'
}

export function formatCompletionRate(rate?: number): string {
  if (rate === undefined || rate === null) return '-'
  return `${(rate * 100).toFixed(1)}%`
}

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR
const UNLIMITED_DAYS = 180

export function formatReadableMinutes(minutes?: number | null): string {
  if (typeof minutes !== 'number' || !Number.isFinite(minutes)) return '-'
  const totalMinutes = Math.abs(Math.trunc(minutes))
  const days = Math.floor(totalMinutes / MINUTES_PER_DAY)
  const hours = Math.floor((totalMinutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR)
  const mins = totalMinutes % MINUTES_PER_HOUR
  const parts: string[] = []
  if (days > 0) parts.push(`${days} 天`)
  if (hours > 0) parts.push(`${hours} 小时`)
  if (mins > 0 || parts.length === 0) parts.push(`${mins} 分钟`)
  return parts.join(' ')
}

export function formatOffsetDescription(minutes: number): string {
  if (minutes === 0) return '上课时开始'
  const absMinutes = Math.abs(minutes)
  if (absMinutes > UNLIMITED_DAYS * MINUTES_PER_DAY) return '不限时'
  const prefix = minutes > 0 ? '上课后' : '上课前'
  return `${prefix} ${formatReadableMinutes(minutes)}开始`
}

export function formatDurationDescription(minutes?: number | null): string {
  if (typeof minutes === 'number' && minutes > UNLIMITED_DAYS * MINUTES_PER_DAY) return '不限时'
  const durationText = formatReadableMinutes(minutes)
  return durationText === '-' ? '-' : `持续 ${durationText}`
}

export function isUnlimited(offsetMinutes?: number | null, durationMinutes?: number | null): boolean {
  const threshold = UNLIMITED_DAYS * MINUTES_PER_DAY
  return typeof offsetMinutes === 'number' && Math.abs(offsetMinutes) > threshold
    && typeof durationMinutes === 'number' && durationMinutes > threshold
}

export interface DataCollectionFormData {
  fillBlankAnswers: Record<string, string>
  tableCellAnswers: Record<string, string>
  photo: File | null
  document: File | null
}

export interface DataCollectionSubmitParams {
  fillBlankAnswers?: Record<string, string>
  tableCellAnswers?: Record<string, string>
  attachments?: File
}

export function fillBlankAnswersToRecord(answers?: FillBlankAnswer[] | null): Record<string, string> {
  if (!answers || !Array.isArray(answers)) return {}
  return answers.reduce((acc, item) => {
    if (item.fieldName) acc[item.fieldName] = item.value ?? ''
    return acc
  }, {} as Record<string, string>)
}

export function tableCellAnswersToRecord(answers?: TableCellAnswer[] | null): Record<string, string> {
  if (!answers || !Array.isArray(answers)) return {}
  return answers.reduce((acc, item) => {
    if (item.rowIndex != null && item.columnIndex != null) acc[`${item.rowIndex}-${item.columnIndex}`] = item.value ?? ''
    return acc
  }, {} as Record<string, string>)
}

export function recordToFillBlankAnswers(record: Record<string, string>): FillBlankAnswer[] {
  return Object.entries(record).map(([fieldName, value]) => ({ fieldName, value }))
}

export function recordToTableCellAnswers(record: Record<string, string>): TableCellAnswer[] {
  return Object.entries(record).map(([key, value]) => {
    const parts = key.split('-')
    return { rowIndex: Number(parts[0]), columnIndex: Number(parts[1]), value }
  })
}

export function dataCollectionToFormData(detail?: DataCollectionDetail | null) {
  let dataFields: Record<string, string> = {}
  let tableData = { rowHeaders: [] as string[], columnHeaders: [] as string[], answers: {} as Record<string, string> }

  if (!detail) return { dataFields, tableData }

  if (detail.fillBlankRemark?.fillBlanks) dataFields = fillBlankAnswersToRecord(detail.fillBlankRemark.fillBlanks)
  if (Array.isArray(detail.fillBlankAnswers) && detail.fillBlankAnswers.length > 0) dataFields = fillBlankAnswersToRecord(detail.fillBlankAnswers)

  const { tableRemark } = detail
  if (tableRemark?.tableRowHeaders && tableRemark?.tableColumnHeaders) {
    tableData = { rowHeaders: tableRemark.tableRowHeaders, columnHeaders: tableRemark.tableColumnHeaders, answers: {} }
  }
  if (Array.isArray(detail.tableCellAnswers) && detail.tableCellAnswers.length > 0) {
    tableData.answers = tableCellAnswersToRecord(detail.tableCellAnswers)
  }

  return { dataFields, tableData }
}

export function parseTableConfig(answers: Record<string, string>) {
  const rowSet = new Set<string>()
  const colSet = new Set<string>()
  Object.keys(answers).forEach((key) => {
    const parts = key.split('-')
    if (parts.length === 2) {
      if (parts[0]) rowSet.add(parts[0])
      if (parts[1]) colSet.add(parts[1])
    }
  })
  return { rowHeaders: Array.from(rowSet), columnHeaders: Array.from(colSet), answers }
}

export function getSubmissionTypeSeverity(type: string): 'success' | 'info' | 'warn' | 'danger' {
  const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger'> = {
    实验报告: 'info', 数据文件: 'success', 其他: 'warn',
  }
  return severityMap[type] || 'info'
}

export function getTimeWindowText(step: StepTimeConfig, baseTime?: Date | string): string {
  const validation = stepTimeValidation(step, baseTime)
  if (!validation) return ''
  return `${dayjs(validation.startTime).format('HH:mm')} - ${dayjs(validation.endTime).format('HH:mm')}`
}

export function getExperimentNameFromClasses(classExperiments: ClassExperimentDetailResponse[]): string {
  if (!classExperiments || classExperiments.length === 0) return '未知实验'
  return classExperiments[0]!.experimentName || '未知实验'
}

export function getExperimentTimeRange(classExperiments: ClassExperimentDetailResponse[]): string {
  if (!classExperiments || classExperiments.length === 0) return '暂无时间安排'
  const first = classExperiments[0]!
  if (!first.startTime || !first.endTime) return '暂无时间安排'
  const fmt = (d: string) => dayjs(d).format('MM-DD HH:mm')
  return `${fmt(first.startTime)} ~ ${fmt(first.endTime)}`
}

export function getExperimentLocation(classExperiments: ClassExperimentDetailResponse[]): string {
  if (!classExperiments || classExperiments.length === 0) return '暂无地点'
  return classExperiments[0]!.experimentLocation || '暂无地点'
}

export function formatDateTimeRange(start?: string, end?: string): string {
  if (!start || !end) return ''
  const startDate = dayjs(start)
  const endDate = dayjs(end)
  const now = dayjs()
  let status = ''
  if (now.isBefore(startDate)) status = '未开始'
  else if (now.isAfter(endDate)) status = '已结束'
  else status = '进行中'
  return `${startDate.format('YYYY/MM/DD')} ${status}`
}
