/**
 * 查询签到列表 Hook
 */

import { unref, computed, isRef, ref, type MaybeRef } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getApiTeacherAttendanceByClassExperimentByClassExperimentId } from '@/core/api/generated'
import client from '@/core/api/config'

export function useQueryAttendanceListByClassExperimentId(
  classExperimentId: MaybeRef<number | undefined>,
  classCode?: MaybeRef<string|undefined>
) {
  const classExperimentIdRef = isRef(classExperimentId) ? classExperimentId : ref(classExperimentId)
  const classCodeRef = isRef(classCode) ? classCode : ref(classCode)
  const query =  useQuery({
    queryKey:computed(()=>['teacher', 'attendance', 'list', unref(classExperimentIdRef), unref(classCodeRef)]),
    queryFn: async () => {
      return getApiTeacherAttendanceByClassExperimentByClassExperimentId({
        path: {
          classExperimentId: unref(classExperimentIdRef)!,
        },
        query:{
          classCode: unref(classCodeRef),
        },
        client,
      })
    },
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(classExperimentIdRef)),
  })
  return {
    ...query,
    classExperimentIdRef,
    classCodeRef
  }
}