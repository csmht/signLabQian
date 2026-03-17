/**
 * 实验相关格式化函数
 */

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR

/**
 * 将分钟数转换为易读的中文时长
 *
 * @param minutes - 分钟数
 * @returns 例如 "1 天 2 小时 30 分钟"
 */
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

/**
 * 格式化时间偏移量描述
 *
 * 将分钟数转换为友好的描述文本，用于显示"上课后多久开始"
 *
 * @param minutes - 偏移量（分钟）
 * @returns 格式化后的描述文本
 *
 * @example
 * formatOffsetDescription(0)    // "上课时开始"
 * formatOffsetDescription(30)   // "上课后 30 分钟开始"
 * formatOffsetDescription(90)   // "上课后 1 小时 30 分钟开始"
 * formatOffsetDescription(120)  // "上课后 2 小时开始"
 * formatOffsetDescription(-90)  // "上课前 1 小时 30 分钟开始"
 */
export function formatOffsetDescription(minutes: number): string {
  if (minutes === 0) return '上课时开始'

  const prefix = minutes > 0 ? '上课后' : '上课前'
  return `${prefix} ${formatReadableMinutes(minutes)}开始`
}

/**
 * 格式化持续时间描述
 *
 * 将分钟数转换为友好的描述文本，用于显示"持续时间"
 *
 * @param minutes - 持续时间（分钟）
 * @returns 格式化后的描述文本
 *
 * @example
 * formatDurationDescription(30)   // "持续 30 分钟"
 * formatDurationDescription(90)   // "持续 1 小时 30 分钟"
 * formatDurationDescription(120)  // "持续 2 小时"
 * formatDurationDescription(1500) // "持续 1 天 1 小时"
 */
export function formatDurationDescription(minutes?: number | null): string {
  const durationText = formatReadableMinutes(minutes)
  return durationText === '-' ? '-' : `持续 ${durationText}`
}
