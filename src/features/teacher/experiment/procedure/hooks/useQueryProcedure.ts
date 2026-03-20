import { type Ref, unref, computed } from 'vue'
import {
  getApiTeacherProceduresDataCollectionByProcedureId,
  getApiTeacherProceduresExperimentByExperimentId,
  getApiTeacherProceduresTopicByProcedureId,
  getApiTeacherProceduresVideoByProcedureId,
} from '@/core/api/generated'
import { useQuery } from '@tanstack/vue-query'
import client from '@/core/api/config'

/**
 * 查询指定实验的所有步骤
 */
export function useQueryProceduresByExperiment(
  experimentId: Ref<number | undefined>,
  options?: {
    enabled?: Ref<boolean>
    classExperimentId?: Ref<number | undefined>
  },
) {
  return useQuery({
    queryKey: computed(() => ['procedures', 'experiment', unref(experimentId), unref(options?.classExperimentId)]),
    queryFn: () =>
      getApiTeacherProceduresExperimentByExperimentId({
        path: { experimentId: unref(experimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => {
      const id = unref(experimentId)
      const isValidId = id !== undefined && !Number.isNaN(id) && id > 0
      const explicitEnabled = options?.enabled ? unref(options.enabled) : true
      return isValidId && explicitEnabled
    }),
  })
}

/**
 * 查询单个步骤详情
 */
export function useQueryProcedureById(
  procedureId: Ref<number | undefined>,
  procedureType: Ref<number | undefined>,
) {
  return useQuery({
    queryKey: computed(() => ['procedure', unref(procedureId), unref(procedureType)]),
    queryFn: async () => {
      const id = unref(procedureId)!
      const type = unref(procedureType)

      if (type === 1) {
        return getApiTeacherProceduresVideoByProcedureId({
          path: { procedureId: id },
          client,
        })
      }

      if (type === 2) {
        return getApiTeacherProceduresDataCollectionByProcedureId({
          path: { procedureId: id },
          client,
        })
      }

      if (type === 3 || type === 5) {
        return getApiTeacherProceduresTopicByProcedureId({
          path: { procedureId: id },
          client,
        })
      }

      throw new Error(`Unsupported procedure type: ${type}`)
    },
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(procedureId) && !!unref(procedureType)),
  })
}
