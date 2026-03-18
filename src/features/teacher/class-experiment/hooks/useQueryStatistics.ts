/**
 * 班级实验完成统计查询 Hook
 */

import { type Ref, unref, computed } from 'vue'
import { getApiTeacherStudentsClassesExperimentsStatistics } from '@/core/api/generated'
import type { ClassExperimentStatisticsResponse } from '@/core/api/generated'
import { useQuery } from '@tanstack/vue-query'
import client from '@/core/api/config'

/**
 * 查询班级实验学生完成统计
 */
export function useQueryStatistics(
  classExperimentId: Ref<number | undefined>,
) {
  return useQuery({
    queryKey: computed(() => ['class-experiment-statistics', unref(classExperimentId)]),
    queryFn: () =>
      getApiTeacherStudentsClassesExperimentsStatistics({
        query: {
          classExperimentId: unref(classExperimentId)!,
        },
        client,
      }),
    select: (res): ClassExperimentStatisticsResponse | undefined => res.data?.data,
    enabled: computed(() => !!unref(classExperimentId)),
  })
}

export type StatisticsData = ClassExperimentStatisticsResponse
