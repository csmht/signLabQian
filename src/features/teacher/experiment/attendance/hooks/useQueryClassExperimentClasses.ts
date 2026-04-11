/**
 * 查询班级实验绑定的班级列表 Hook
 */

import { unref, computed, isRef, ref, type MaybeRef } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getApiTeacherExperimentsClassExperimentsByClassExperimentIdClasses } from '@/core/api/generated'
import client from '@/core/api/config'

export interface ClassExperimentClassInfo {
  classCode: string
  className: string
}

export function useQueryClassExperimentClasses(
  classExperimentId: MaybeRef<number | undefined>,
) {
  const idRef = isRef(classExperimentId) ? classExperimentId : ref(classExperimentId)

  const query = useQuery({
    queryKey: computed(() => ['teacher', 'class-experiment', 'classes', unref(idRef)]),
    queryFn: async () => {
      const res = await getApiTeacherExperimentsClassExperimentsByClassExperimentIdClasses({
        path: { classExperimentId: unref(idRef)! },
        client,
      })
      return (res.data?.data ?? []) as unknown as ClassExperimentClassInfo[]
    },
    enabled: computed(() => !!unref(idRef)),
  })

  return query
}
