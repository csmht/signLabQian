import dayjs from 'dayjs'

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

/**
 * 跨端共享的步骤时间计算工具。
 */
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

  static calculateTimeWindow(
    baseTime: Date,
    config: ProcedureTimeConfig,
    currentTime: Date = new Date(),
  ): ProcedureTimeWindow {
    const startTime = this.calculateStartTime(baseTime, config.offsetMinutes)
    const endTime = this.calculateEndTime(startTime, config.durationMinutes)
    const isAvailable = currentTime >= startTime && currentTime <= endTime
    const remainingMinutes = isAvailable
      ? Math.max(0, Math.floor((endTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS))
      : 0

    return {
      startTime,
      endTime,
      isAvailable,
      remainingMinutes,
    }
  }

  static isStarted(
    baseTime: Date,
    offsetMinutes: number,
    currentTime: Date = new Date(),
  ): boolean {
    return currentTime >= this.calculateStartTime(baseTime, offsetMinutes)
  }

  static isEnded(
    baseTime: Date,
    config: ProcedureTimeConfig,
    currentTime: Date = new Date(),
  ): boolean {
    return currentTime > this.calculateEndTime(
      this.calculateStartTime(baseTime, config.offsetMinutes),
      config.durationMinutes,
    )
  }

  static getMinutesUntilStart(
    baseTime: Date,
    offsetMinutes: number,
    currentTime: Date = new Date(),
  ): number {
    const startTime = this.calculateStartTime(baseTime, offsetMinutes)
    if (currentTime >= startTime) {
      return 0
    }

    return Math.ceil((startTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS)
  }

  static getMinutesUntilEnd(
    baseTime: Date,
    config: ProcedureTimeConfig,
    currentTime: Date = new Date(),
  ): number {
    const endTime = this.calculateEndTime(
      this.calculateStartTime(baseTime, config.offsetMinutes),
      config.durationMinutes,
    )
    if (currentTime >= endTime) {
      return 0
    }

    return Math.ceil((endTime.getTime() - currentTime.getTime()) / MINUTE_TO_MS)
  }

  static formatTimeWindow(timeWindow: ProcedureTimeWindow): string {
    const format = (date: Date) => dayjs(date).format('YYYY-MM-DD HH:mm')
    return `${format(timeWindow.startTime)} - ${format(timeWindow.endTime)}`
  }

  static calculateMultipleTimeWindows(
    baseTime: Date,
    configs: ProcedureTimeConfig[],
    currentTime: Date = new Date(),
  ): ProcedureTimeWindow[] {
    return configs.map((config) => this.calculateTimeWindow(baseTime, config, currentTime))
  }

  static isValidConfig(config: ProcedureTimeConfig): boolean {
    return (
      config.offsetMinutes >= 0 &&
      config.durationMinutes > 0 &&
      Number.isInteger(config.offsetMinutes) &&
      Number.isInteger(config.durationMinutes)
    )
  }
}
