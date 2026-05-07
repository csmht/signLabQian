import { DATA_COLLECTION_TYPE } from '@/constants/procedure'

export const WARN_THRESHOLD_MINUTES = 10

export const VIDEO_CONFIG = {
  SEEK_TOLERANCE: 0.5,
} as const

export const ANSWER_FORMAT_HINT = {
  1: '请选择一个选项',
  2: '可选择多个选项，答案以 A-B-C 格式提交',
  3: '请选择正确或错误',
  4: '请填写答案内容',
  5: '请输入详细的文字回答',
} as const

export const CHOICE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const

export const TRUE_FALSE_OPTIONS = [
  { label: '正确', value: '正确' },
  { label: '错误', value: '错误' },
] as const

export const DATA_COLLECTION_TYPE_LABELS = {
  [DATA_COLLECTION_TYPE.KEY_DATA]: '关键数据',
  [DATA_COLLECTION_TYPE.TABLE_DATA]: '表格数据',
  [DATA_COLLECTION_TYPE.UPLOAD_ONLY]: '仅上传图片/文档',
} as const

export const FILE_UPLOAD_LIMITS = {
  PHOTO_MAX_SIZE: 10 * 1024 * 1024,
  DOC_MAX_SIZE: 20 * 1024 * 1024,
  PHOTO_ACCEPT: 'image/*',
  DOC_ACCEPT: '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const

export const ERROR_MESSAGES = {
  PHOTO_REQUIRED: '请上传照片',
  DOC_REQUIRED: '请上传文档',
  INVALID_PHOTO_FORMAT: '请上传图片文件',
  INVALID_DOC_FORMAT: '请上传 Word 文档（.doc 或 .docx）',
  PHOTO_TOO_LARGE: '照片大小不能超过 10MB',
  DOC_TOO_LARGE: '文档大小不能超过 20MB',
} as const
