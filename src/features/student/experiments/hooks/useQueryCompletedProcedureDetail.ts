import { type MaybeRef, computed, unref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getApiStudentProcedureSubmissionsCompleted } from '@/core/api/generated'
import client from '@/core/api/config'

export interface UseQueryCompletedProcedureDetailOptions {
  courseId: MaybeRef<string | undefined>
  experimentId: MaybeRef<number | undefined>
  procedureId: MaybeRef<number | undefined>
  enabled?: MaybeRef<boolean | undefined>
}

/**
 * 查询已完成步骤详情
 */
export function useQueryCompletedProcedureDetail(
  options: UseQueryCompletedProcedureDetailOptions
) {
  return useQuery({
    queryKey: computed(() => [
      'student-procedure-completed',
      unref(options.courseId),
      unref(options.experimentId),
      unref(options.procedureId),
    ]),
    queryFn: () =>
      getApiStudentProcedureSubmissionsCompleted({
        query: {
          courseId: unref(options.courseId)!,
          experimentId: unref(options.experimentId)!,
          procedureId: unref(options.procedureId)!,
        },
        client,
      }),
    select: (response) => response.data?.data,
    enabled: computed(
      () =>
        !!unref(options.courseId) &&
        !!unref(options.experimentId) &&
        !!unref(options.procedureId) &&
        (unref(options.enabled) ?? true)
    ),
  })
}
