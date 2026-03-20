import { type MaybeRef, computed, unref } from 'vue'
import type {
  StudentExperimentDetailResponse,
  StudentProcedureDetailResponse,
} from '@/core/api/generated'

/**
 * 从实验详情中提取当前步骤的基础信息
 */
export function useProcedureBasicDetail(
  stepId: MaybeRef<number>,
  experimentDetail: MaybeRef<StudentExperimentDetailResponse | undefined>
) {
  const basicProcedureDetail = computed(() => {
    const procedures = unref(experimentDetail)?.procedures
    if (!procedures) return undefined

    return procedures.find(
      (step: StudentProcedureDetailResponse) => step.id === unref(stepId)
    )
  })

  const isCompleted = computed(() => basicProcedureDetail.value?.isCompleted ?? false)
  const isAccessible = computed(() => basicProcedureDetail.value?.isAccessible ?? true)
  const hasBasicDetail = computed(() => basicProcedureDetail.value !== undefined)

  return {
    basicProcedureDetail,
    isCompleted,
    isAccessible,
    hasBasicDetail,
  }
}
