/**
 * 共享格式化函数
 */
import dayjs from 'dayjs'

/**
 * 格式化日期时间
 * @param dateStr - 日期字符串或 Date 对象
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(dateStr?: string | Date): string {
  if (!dateStr) return "-"
  return dayjs(dateStr).format('YYYY/MM/DD HH:mm')
}

/**
 * 格式化短日期（不包含时间）
 * @param dateStr - 日期字符串或 Date 对象
 * @returns 格式化后的日期字符串
 */
export function formatDateShort(dateStr?: string | Date): string {
  if (!dateStr) return "-"
  return dayjs(dateStr).format('YYYY/MM/DD')
}

/**
 * 格式化短时间（仅时分）
 * @param dateStr - 日期字符串或 Date 对象
 * @returns 格式化后的时间字符串
 */
export function formatTimeShort(dateStr?: string | Date): string {
  if (!dateStr) return "-"
  return dayjs(dateStr).format('HH:mm')
}

/**
 * 格式化文件大小
 * @param bytes - 字节数
 * @returns 格式化后的文件大小
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes) return "-"
  const units = ["B", "KB", "MB", "GB"]
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(2)} ${units[unitIndex]}`
}
