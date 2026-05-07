/**
 * 班级实验关联相关常量
 * 合并自 teacher/class-experiment/constants/config.ts + messages.ts + submission.ts
 */

import { SUBMISSION_STATUS } from '@/constants/submission'

export { SUBMISSION_STATUS }
export type { SubmissionStatus } from '@/constants/submission'

export const ATTENDANCE_TABLE_PAGE_SIZE = 10
export const NOT_ATTENDANCE_TABLE_PAGE_SIZE = 5

// ---- 消息文本 ----

export const LOADING_MESSAGE = '加载...'
export const NO_SUBMISSION_MESSAGE = '暂无学生提交'
export const NO_STUDENT_SELECTED_MESSAGE = '请选择学生查看提交记录'
export const LOADING_STUDENT_MESSAGE = '加载中...'
export const NO_STUDENT_SUBMISSION_MESSAGE = '该学生暂无提交记录'
export const LOAD_SUBMISSIONS_ERROR_MESSAGE = '提交记录加载失败，请重试'
export const RETRY_BUTTON_LABEL = '重试'

export const GRADE_DIALOG_TITLE = '批改'
export const SUBMISSION_TYPE_LABEL = '提交类型'
export const SCORE_LABEL = '得分'
export const COMMENT_LABEL = '评语'
export const UNKNOWN_TYPE = '未知'
export const REGRADE_BUTTON = '重新批改'
export const GRADE_BUTTON = '批改'
export const DEFAULT_SUBMISSION_TITLE = '提交记录'
export const SUBMIT_TIME_LABEL = '提交时间'
export const SCORE_DISPLAY = '得分'
export const COMMENT_DISPLAY = '评语'
