/**
 * 查询签到列表 Hook
 */

import { type Ref, unref, computed, isRef, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getApiTeacherAttendanceByClassExperimentByClassExperimentId } from '@/core/api/generated'
import client from '@/core/api/config'

export function useQueryAttendanceListByClassExperimentId(
  classExperimentId: Ref<number | undefined> | number | undefined,
) {
  const classExperimentIdRef = isRef(classExperimentId) ? classExperimentId : ref(classExperimentId)
  return useQuery({
    queryKey:computed(()=>['teacher', 'attendance', 'list', unref(classExperimentIdRef)]),
    queryFn: async () => {
      return getApiTeacherAttendanceByClassExperimentByClassExperimentId({
        path: {
          classExperimentId: unref(classExperimentIdRef)!,
        },
        client,
      })
    },
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(classExperimentIdRef)),
  })
}