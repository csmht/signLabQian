/**
 * 数据采集���骤类型定义
 */

import type {
  DataCollectionDetail,
  FillBlankAnswer,
  TableCellAnswer,
} from '@/core/api/generated'

/**
 * 表单数据类型
 */
export interface DataCollectionFormData {
  fillBlankAnswers: Record<string, string>
  tableCellAnswers: Record<string, string>
  photo: File | null
  document: File | null
}

/**
 * 提交参数类型
 * 注意：fillBlankAnswers 和 tableCellAnswers 直接使用 Record 类型，
 * 在 hook 中序列化为 JSON 字符串发送给后端
 */
export interface DataCollectionSubmitParams {
  fillBlankAnswers?: Record<string, string>
  tableCellAnswers?: Record<string, string>
  attachments?: File
}


/**
 * 将 FillBlankAnswer 数组转换为 Record
 */
export function fillBlankAnswersToRecord(answers?: FillBlankAnswer[] | null): Record<string, string> {
  if (!answers || !Array.isArray(answers)) return {}
  return answers.reduce((acc, item) => {
    if (item.fieldName) {
      acc[item.fieldName] = item.value ?? ''
    }
    return acc
  }, {} as Record<string, string>)
}

/**
 * 将 TableCellAnswer 数组转换为 Record
 * key 格式为 "rowIndex-columnIndex"（如 "0-0", "1-2"）
 */
export function tableCellAnswersToRecord(answers?: TableCellAnswer[] | null): Record<string, string> {
  if (!answers || !Array.isArray(answers)) return {}
  return answers.reduce((acc, item) => {
    if (item.rowIndex != null && item.columnIndex != null) {
      const key = `${item.rowIndex}-${item.columnIndex}`
      acc[key] = item.value ?? ''
    }
    return acc
  }, {} as Record<string, string>)
}

/**
 * 将 Record 转换为 FillBlankAnswer 数组
 */
export function recordToFillBlankAnswers(record: Record<string, string>): FillBlankAnswer[] {
  return Object.entries(record).map(([fieldName, value]) => ({
    fieldName,
    value,
  }))
}

/**
 * 将 Record 转换为 TableCellAnswer 数组
 * key 格式为 "rowIndex-columnIndex"，解析为 rowIndex + columnIndex 字段
 */
export function recordToTableCellAnswers(record: Record<string, string>): TableCellAnswer[] {
  return Object.entries(record).map(([key, value]) => {
    const parts = key.split('-')
    return {
      rowIndex: Number(parts[0]),
      columnIndex: Number(parts[1]),
      value,
    }
  })
}

/**
 * 从 DataCollectionDetail 转换为表单数据
 *
 * 新结构直接提供 fillBlankRemark / tableRemark，无需 JSON.parse
 * 已完成的提交会有 fillBlankAnswers / tableCellAnswers 字段
 */
export function dataCollectionToFormData(detail?: DataCollectionDetail | null): {
  dataFields: Record<string, string>
  tableData: {
    rowHeaders: string[]
    columnHeaders: string[]
    answers: Record<string, string>
  }
} {
  let dataFields: Record<string, string> = {}
  let tableData = { rowHeaders: [] as string[], columnHeaders: [] as string[], answers: {} as Record<string, string> }

  if (!detail) return { dataFields, tableData }

  // type=1（填空类型）：优先使用已提交答案，否则从 fillBlankRemark 获取字段配置
  if (detail.fillBlankRemark?.fillBlanks) {
    dataFields = fillBlankAnswersToRecord(detail.fillBlankRemark.fillBlanks)
  }
  // 已完成的提交覆盖为实际答案
  if (Array.isArray(detail.fillBlankAnswers) && detail.fillBlankAnswers.length > 0) {
    dataFields = fillBlankAnswersToRecord(detail.fillBlankAnswers)
  }

  // type=2（表格类型）：从 tableRemark 获取表头配置
  const { tableRemark } = detail
  if (tableRemark?.tableRowHeaders && tableRemark?.tableColumnHeaders) {
    tableData = {
      rowHeaders: tableRemark.tableRowHeaders,
      columnHeaders: tableRemark.tableColumnHeaders,
      answers: {},
    }
  }
  // 已完成的提交覆盖为实际答案
  if (Array.isArray(detail.tableCellAnswers) && detail.tableCellAnswers.length > 0) {
    tableData.answers = tableCellAnswersToRecord(detail.tableCellAnswers)
  }

  return { dataFields, tableData }
}

/**
 * 解析表格配置，提取行列表头
 */
export function parseTableConfig(answers: Record<string, string>): {
  rowHeaders: string[]
  columnHeaders: string[]
  answers: Record<string, string>
} {
  const rowSet = new Set<string>()
  const colSet = new Set<string>()

  Object.keys(answers).forEach((key) => {
    const parts = key.split('-')
    if (parts.length === 2) {
      const [row, col] = parts
      if (row) rowSet.add(row)
      if (col) colSet.add(col)
    }
  })

  return {
    rowHeaders: Array.from(rowSet),
    columnHeaders: Array.from(colSet),
    answers,
  }
}
