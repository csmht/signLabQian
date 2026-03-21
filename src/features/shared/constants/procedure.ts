/**
 * 共享的实验步骤常量。
 *
 * 学生端和教师端都会用到这些基础枚举，不应该互相跨 feature 引用。
 */
export const DATA_COLLECTION_TYPE = {
  KEY_DATA: 1,
  TABLE_DATA: 2,
  UPLOAD_ONLY: 3,
} as const
