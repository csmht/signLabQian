import dayjs from 'dayjs'
import type { StudentProcedureDetailResponse } from '@/core/api/generated'
import { STEP_STATUS, STEP_STATUS_TEXT, STEP_STATUS_SEVERITY, type StepStatus } from '@/constants/student/status'

export function formatVideoDuration(seconds?: number): string {
  if (!seconds) return ''
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

export function parseJson(jsonStr: string): Record<string, any> {
  try { return JSON.parse(jsonStr || '{}') } catch { return {} }
}

export function parseArray(str: string): string[] | undefined {
  if (!str.trim()) return undefined
  return str.split(',').map(s => s.trim()).filter(Boolean)
}

export function stringifyArray(arr?: number[] | string[] | null): string {
  if (!arr || arr.length === 0) return ''
  return arr.map(String).join(',')
}

const MINUTE_TO_MS = 60_000

export interface ProcedureTimeConfig {
  offsetMinutes: number
  durationMinutes: number
}

export interface ProcedureTimeWindow {
  startTime: Date
  endTime: Date
  isAvailable: boolean
  remainingMinutes: number
}

export class ProcedureTimeCalculator {
  static calculateStartTime(baseTime: Date, offsetMinutes: number): Date {
    const startTime = new Date(baseTime)
    startTime.setTime(startTime.getTime() + offsetMinutes * MINUTE_TO_MS)
    return startTime
  }

  static calculateEndTime(startTime: Date, durationMinutes: number): Date {
    const endTime = new Date(startTime)
    endTime.setTime(endTime.getTime() + durationMinutes * MINUTE_TO_MS)
    return endTime
  }

  static calculateTimeWindow(baseTime: Date, config: ProcedureTimeConfig, currentTime: Date = new Date()): ProcedureTimeWindow {
    const startTime = this.calculateStartTime(baseTime, config.offsetMinutes)
    const endTime = this.calculateEndTime(startTime, config.durationMinutes)
    const isAvailable = currentTime >= startTime && currentTime <= endTime
    const remainingMinutes = isAvailable
      ? Math.max(0, Math.floor((endTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS))
      : 0
    return { startTime, endTime, isAvailable, remainingMinutes }
  }

  static isStarted(baseTime: Date, offsetMinutes: number, currentTime: Date = new Date()): boolean {
    return currentTime >= this.calculateStartTime(baseTime, offsetMinutes)
  }

  static isEnded(baseTime: Date, config: ProcedureTimeConfig, currentTime: Date = new Date()): boolean {
    return currentTime > this.calculateEndTime(this.calculateStartTime(baseTime, config.offsetMinutes), config.durationMinutes)
  }

  static getMinutesUntilStart(baseTime: Date, offsetMinutes: number, currentTime: Date = new Date()): number {
    const startTime = this.calculateStartTime(baseTime, offsetMinutes)
    if (currentTime >= startTime) return 0
    return Math.ceil((startTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS)
  }

  static getMinutesUntilEnd(baseTime: Date, config: ProcedureTimeConfig, currentTime: Date = new Date()): number {
    const endTime = this.calculateEndTime(this.calculateStartTime(baseTime, config.offsetMinutes), config.durationMinutes)
    if (currentTime >= endTime) return 0
    return Math.ceil((endTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS)
  }

  static formatTimeWindow(timeWindow: ProcedureTimeWindow): string {
    const format = (date: Date) => dayjs(date).format('YYYY-MM-DD HH:mm')
    return `${format(timeWindow.startTime)} - ${format(timeWindow.endTime)}`
  }

  static calculateMultipleTimeWindows(baseTime: Date, configs: ProcedureTimeConfig[], currentTime: Date = new Date()): ProcedureTimeWindow[] {
    return configs.map((config) => this.calculateTimeWindow(baseTime, config, currentTime))
  }

  static isValidConfig(config: ProcedureTimeConfig): boolean {
    return config.offsetMinutes >= 0 && config.durationMinutes > 0 &&
      Number.isInteger(config.offsetMinutes) && Number.isInteger(config.durationMinutes)
  }
}

export type ProcedureStep = StudentProcedureDetailResponse

export type StepTimeConfig = Pick<StudentProcedureDetailResponse, 'offsetMinutes' | 'durationMinutes'>

export type StepTimeValidation = {
  isAvailable: boolean
  isNotStarted: boolean
  isEnded: boolean
  remainingMinutes: number
  minutesUntilStart: number
  startTime: Date
  endTime: Date
  statusText: string
}

export function stepTimeValidation(step: StepTimeConfig, baseTime?: Date | string): StepTimeValidation | null {
  if (step.offsetMinutes === undefined || step.durationMinutes === undefined) return null

  const base = baseTime ? new Date(baseTime) : new Date()
  const now = new Date()
  const startTime = new Date(base.getTime() + step.offsetMinutes * 60000)
  const endTime = new Date(startTime.getTime() + step.durationMinutes * 60000)

  const isNotStarted = now < startTime
  const isEnded = now > endTime
  const isAvailable = !isNotStarted && !isEnded
  const remainingMinutes = isAvailable ? Math.floor((endTime.getTime() - now.getTime()) / 60000) : 0
  const minutesUntilStart = isNotStarted ? Math.ceil((startTime.getTime() - now.getTime()) / 60000) : 0

  return {
    isAvailable, isNotStarted, isEnded, remainingMinutes, minutesUntilStart, startTime, endTime,
    statusText: isAvailable ? `进行中，剩余 ${remainingMinutes} 分钟` : isNotStarted ? `${minutesUntilStart} 分钟后开始` : '已结束',
  }
}

export function getTimeUnavailableMessage(step: ProcedureStep | StepTimeConfig, baseTime?: Date | string): string {
  const validation = stepTimeValidation(step, baseTime)
  if (!validation) return '时间未配置'
  if (validation.isNotStarted) return '步骤尚未开始'
  if (validation.isEnded) return '步骤已结束'
  return '步骤不可用'
}

export { STEP_STATUS, STEP_STATUS_TEXT, STEP_STATUS_SEVERITY }
export type { StepStatus }

export function getStepStatus(step: StudentProcedureDetailResponse): StepStatus {
  if (step.isCompleted) return STEP_STATUS.COMPLETED
  if (step.isAccessible === false) return STEP_STATUS.INACCESSIBLE
  return STEP_STATUS.IN_PROGRESS
}

export function getStepStatusText(step: StudentProcedureDetailResponse): string {
  return STEP_STATUS_TEXT[getStepStatus(step)]
}

export function getStepStatusSeverity(step: StudentProcedureDetailResponse): 'success' | 'info' | 'warn' | 'danger' {
  return STEP_STATUS_SEVERITY[getStepStatus(step)]
}

export function getInaccessibleReason(step: StudentProcedureDetailResponse): string {
  return step.inaccessibleReason || '请先完成前置步骤'
}
