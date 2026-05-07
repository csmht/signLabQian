/**
 * Experiment Feature 统一导出
 */

// Components
export { default as ExperimentDetailDialog } from './components/ExperimentDetailDialog.vue'
export { default as ExperimentFormDialog } from './components/ExperimentFormDialog.vue'
export { default as ExperimentTable } from './components/ExperimentTable.vue'
export { default as ProcedureFormDialog } from './procedure/components/ProcedureFormDialog.vue'
export { default as ProcedureList } from './procedure/components/ProcedureList.vue'

export { default as ProcedureVideoForm } from './procedure/components/procedure-forms/ProcedureVideoForm.vue'
export { default as ProcedureDataCollectionForm } from './procedure/components/procedure-forms/ProcedureDataCollectionForm.vue'
export { default as ProcedureTopicForm } from './procedure/components/procedure-forms/ProcedureTopicForm.vue'
export { default as ProcedureTimeConfig } from './procedure/components/procedure-forms/ProcedureTimeConfig.vue'

// Hooks
export * from '@/hooks/teacher/experiment'
export {
  useCreateVideoProcedure,
  useUpdateVideoProcedure,
  useCreateDataCollectionProcedure,
  useUpdateDataCollectionProcedure,
  useCreateTopicProcedure,
  useUpdateTopicProcedure,
  useInsertVideoProcedure,
  useInsertDataCollectionProcedure,
  useInsertTopicProcedure,
  useDeleteProcedure,
  useQueryProceduresByExperiment,
  useQueryProcedureById,
  useQueryVideosAll,
} from '@/hooks/teacher/experiment-procedure'


// Types
export type {
  ProcedureEntity,
  ProcedureType,
  DataCollectionDataType,
  VideoProcedureFormData,
  DataCollectionProcedureFormData,
  TopicProcedureFormData,
  VideoProcedureUpdateFormData,
  DataCollectionProcedureUpdateFormData,
  TopicProcedureUpdateFormData,
  ProcedureFormData,
} from './procedure/types'

export {
  createDefaultProcedureFormData,
} from './procedure/types'

// Constants
export {
  PROCEDURE_TYPE,
  DATA_COLLECTION_TYPE,
  PROCEDURE_TYPE_OPTIONS,
  DATA_COLLECTION_TYPE_OPTIONS,
  DEFAULT_VALUES,
  TIME_LIMITS,
  TIME_UNITS,
  FORM_PLACEHOLDERS,
  FORM_HINTS,
  VALIDATION_RULES,
  JSON_FIELD_PLACEHOLDER,
  ROW_HEADERS_PLACEHOLDER,
  COLUMN_HEADERS_PLACEHOLDER,
  TOPIC_IDS_PLACEHOLDER,
  TOPIC_IDS_HINT,
  MIN_TOPIC_NUMBER,
} from '@/constants/procedure'

// Utils — 向后兼容层，实现已迁移至 @/utils/procedure 和 @/utils/quiz
export {
  formatVideoDuration,
  parseJson,
  parseArray,
  ProcedureTimeCalculator,
} from '@/utils/procedure'

export {
  TimedQuizKeyGenerator,
} from '@/utils/quiz'

