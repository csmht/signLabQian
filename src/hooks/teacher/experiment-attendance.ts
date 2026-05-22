import { teacherKeys } from '@/hooks/keys'
import { type Ref, type MaybeRef, unref, computed, isRef, ref } from 'vue'
import {
  postApiTeacherAttendanceUpdate,
  getApiTeacherAttendanceRecords,
  getApiTeacherAttendanceCount,
  getApiTeacherAttendanceByClassExperimentByClassExperimentId,
  getApiTeacherExperimentsClassExperimentsByClassExperimentIdClasses,
} from '@/core/api/generated'
import type { UpdateAttendanceRequest } from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'

export function useUpdateAttendanceSuccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateAttendanceRequest) => postApiTeacherAttendanceUpdate({ body: data, client }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.attendance.all }) },
  })
}

export function useQueryAttendanceRecords({ courseId, experimentId, enable }: {
  courseId: Ref<string>; experimentId: Ref<string>; enable?: Ref<boolean>
}) {
  return useQuery({
    queryKey: computed(() => teacherKeys.attendance.records(unref(courseId), unref(experimentId))),
    queryFn: () => getApiTeacherAttendanceRecords({ query: { courseId: unref(courseId), experimentId: unref(experimentId) }, client }),
    select: (response) => response.data?.data,
    enabled: computed(() => unref(enable)),
  })
}

export function useQueryAttendanceStatistics({ courseId, experimentId, enable }: {
  courseId: Ref<string>; experimentId: Ref<string>; enable?: Ref<boolean>
}) {
  return useQuery({
    queryKey: computed(() => teacherKeys.attendance.statistics(unref(courseId), unref(experimentId))),
    queryFn: () => getApiTeacherAttendanceCount({ query: { courseId: unref(courseId), experimentId: unref(experimentId) }, client }),
    select: (response) => response.data?.data,
    enabled: computed(() => unref(enable)),
  })
}

export function useQueryAttendanceListByClassExperimentId(
  classExperimentId: MaybeRef<number | undefined>,
  classCode?: MaybeRef<string | undefined>,
) {
  const classExperimentIdRef = isRef(classExperimentId) ? classExperimentId : ref(classExperimentId)
  const classCodeRef = isRef(classCode) ? classCode : ref(classCode)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.attendance.listByClassExperiment(unref(classExperimentIdRef), unref(classCodeRef))),
    queryFn: () => getApiTeacherAttendanceByClassExperimentByClassExperimentId({
      path: { classExperimentId: unref(classExperimentIdRef)! },
      query: { classCode: unref(classCodeRef) },
      client,
    }),
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(classExperimentIdRef)),
  })
  return { ...query, classExperimentIdRef, classCodeRef }
}

export interface ClassExperimentClassInfo {
  classCode: string
  className: string
}

export function useQueryClassExperimentClasses(classExperimentId: MaybeRef<number | undefined>) {
  const idRef = isRef(classExperimentId) ? classExperimentId : ref(classExperimentId)
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.classes(unref(idRef))),
    queryFn: async () => {
      const res = await getApiTeacherExperimentsClassExperimentsByClassExperimentIdClasses({
        path: { classExperimentId: unref(idRef)! }, client,
      })
      return (res.data?.data ?? []) as unknown as ClassExperimentClassInfo[]
    },
    enabled: computed(() => !!unref(idRef)),
  })
}
