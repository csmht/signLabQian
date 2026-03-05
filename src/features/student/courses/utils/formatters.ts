/**
 * 课程相关工具函数
 */

import dayjs from 'dayjs'

/**
 * 格式化日期时间范围，包含状态判断
 * @param start 开始时间
 * @param end 结束时间
 * @returns 格式化后的字符串，如 "2024-01-15 进行中"
 */
export function formatDateTimeRange(start?: string, end?: string): string {
  if (!start || !end) return ''

  const startDate = dayjs(start)
  const endDate = dayjs(end)
  const now = dayjs()

  // 判断课程状态
  let status = ''
  if (now.isBefore(startDate)) {
    status = '未开始'
  } else if (now.isAfter(endDate)) {
    status = '已结束'
  } else {
    status = '进行中'
  }

  const dateStr = startDate.format('YYYY/MM/DD')
  return `${dateStr} ${status}`
}
