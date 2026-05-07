import { type Ref, unref, computed, ref, type ComputedRef } from 'vue'
import {
  postApiTeacherCourses,
  putApiTeacherCoursesById,
  deleteApiTeacherCoursesById,
  getApiTeacherExportCourseGradesByCourseId,
  postApiTeacherCoursesQuery,
  getApiTeacherCoursesById,
  getApiTeacherExperimentsClassExperiments,
  getApiTeacherExperimentsCourseByCourseId,
  getApiTeacherGradesCourseByCourseId,
  getApiTeacherProcedureSubmissionsClass,
} from '@/core/api/generated'
import type { GetFirstParamsType, GetApiParamsTypeBase } from '@/utils/type'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'

export function useCreateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherCourses>) => {
      const response = await postApiTeacherCourses({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['courses-page'] })
      queryClient.invalidateQueries({ queryKey: ['courses-all'] })
    },
  })
}

export function useUpdateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherCoursesById>) => {
      const response = await putApiTeacherCoursesById({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['courses-page'] })
      queryClient.invalidateQueries({ queryKey: ['courses-all'] })
    },
  })
}

export function useDeleteCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await deleteApiTeacherCoursesById({ path: { id }, client })
      return response.data?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['courses-page'] })
      queryClient.invalidateQueries({ queryKey: ['courses-all'] })
    },
  })
}

export function useExportCourseGrades() {
  return useMutation({
    mutationFn: async (courseId: string | Ref<string>) => {
      const response = await getApiTeacherExportCourseGradesByCourseId({
        path: { courseId: unref(courseId) },
        client,
      })
      return response.data
    },
  })
}

function useQueryCourseBase(
  queryParams: GetApiParamsTypeBase<typeof postApiTeacherCoursesQuery, 'body'>,
  options: { queryKey: ComputedRef<readonly unknown[]> },
) {
  return useQuery({
    queryKey: options.queryKey,
    queryFn: () => postApiTeacherCoursesQuery({ body: queryParams, client }),
    select: (res) => res.data?.data,
  })
}

export function useQueryCourseAll() {
  const query = useQueryCourseBase({ pageable: false }, { queryKey: computed(() => ['courses-all']) })
  return { query }
}

export function useQueryCoursePage(initial: { current?: number; size?: number }) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 20)
  const query = useQuery({
    queryKey: computed(() => ['courses-page', current.value, size.value]),
    queryFn: () => postApiTeacherCoursesQuery({ body: { current: current.value, size: size.value }, client }),
    select: (res) => res.data?.data,
  })
  return { current, size, query }
}

export function useQueryCourseById(courseId: Ref<number>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['courses', unref(courseId)]),
    queryFn: () => getApiTeacherCoursesById({ path: { id: unref(courseId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}

export function useQueryCourseExperimentList(courseId: Ref<string | undefined>) {
  return useQuery({
    queryKey: computed(() => ['course-experiments', unref(courseId)]),
    queryFn: () => getApiTeacherExperimentsCourseByCourseId({ path: { courseId: unref(courseId) || '' }, client }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(courseId)),
  })
}

export function useQueryCourseClassExperiments(courseId: Ref<string | undefined>) {
  return useQuery({
    queryKey: computed(() => ['course-class-experiments', unref(courseId)]),
    queryFn: () => getApiTeacherExperimentsClassExperiments({ query: { courseId: unref(courseId), pageable: false }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(courseId)),
  })
}

export function useQueryCourseExperiments(courseId: Ref<string>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['courses', 'experiments', unref(courseId)]),
    queryFn: () => getApiTeacherExperimentsCourseByCourseId({ path: { courseId: unref(courseId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}

export function useQueryCourseGrades(courseId: Ref<string>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['courses', 'grades', unref(courseId)]),
    queryFn: () => getApiTeacherGradesCourseByCourseId({ path: { courseId: unref(courseId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}

export function useQueryCourseSubmissions(classExperimentId: Ref<number | undefined>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['courses', 'submissions', unref(classExperimentId)]),
    queryFn: () => getApiTeacherProcedureSubmissionsClass({ query: { classExperimentId: unref(classExperimentId)! }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
  })
}
