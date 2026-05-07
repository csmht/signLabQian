import { type Ref, unref, computed, ref } from 'vue'
import {
  postApiTeacherExperiments,
  putApiTeacherExperiments,
  deleteApiTeacherExperimentsByExperimentId,
  getApiTeacherExperimentsQuery,
  getApiTeacherExperimentsCourseByCourseId,
  getApiTeacherExperimentsByExperimentId,
  getApiTeacherStudentsClassesExperimentsStatistics,
  getApiTeacherStudentsByStudentUsernameExperimentsProcedures,
} from '@/core/api/generated'
import type { GetFirstParamsType } from '@/utils/type'
import type { QueryOptions } from '@/features/shared/types/UseQueryOptions'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'

function invalidateExperimentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ['experiments'] })
  queryClient.invalidateQueries({ queryKey: ['experiments-page'] })
  queryClient.invalidateQueries({ queryKey: ['experiments-all'] })
}

export function useCreateExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherExperiments>) => {
      const response = await postApiTeacherExperiments({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateExperimentQueries(queryClient) },
  })
}

export function useUpdateExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherExperiments>) => {
      const response = await putApiTeacherExperiments({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateExperimentQueries(queryClient) },
  })
}

export function useDeleteExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof deleteApiTeacherExperimentsByExperimentId>) => {
      const response = await deleteApiTeacherExperimentsByExperimentId({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateExperimentQueries(queryClient) },
  })
}

export function useQueryExperimentAll(options?: Partial<QueryOptions> & {
  courseId?: string; experimentName?: string
}) {
  const courseId = ref(options?.courseId)
  const experimentName = ref(options?.experimentName)
  return useQuery({
    queryKey: computed(() => ['experiments-all', courseId.value, experimentName.value]),
    queryFn: () => getApiTeacherExperimentsQuery({ client, query: { pageable: false, courseId: courseId.value, experimentName: experimentName.value } }),
    select: (res) => res.data?.data?.records,
    enabled: options?.enable,
  })
}

export function useQueryExperimentPage(initial: {
  current?: number; size?: number; courseId?: string; experimentName?: string
}) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const courseId = ref(initial.courseId)
  const experimentName = ref(initial.experimentName)
  const query = useQuery({
    queryKey: computed(() => ['experiments-page', current.value, size.value, courseId.value, experimentName.value]),
    queryFn: () => getApiTeacherExperimentsQuery({ client, query: { current: current.value, size: size.value, courseId: courseId.value, experimentName: experimentName.value, pageable: true } }),
    select: (res) => res.data?.data,
  })
  const experiments = computed(() => query.data.value?.records || [])
  const total = computed(() => query.data.value?.total || 0)
  return { current, size, courseId, experimentName, experiments, total, ...query }
}

export function useQueryExperimentByCourse(courseId: Ref<string>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['experiments', 'course', unref(courseId)]),
    queryFn: () => getApiTeacherExperimentsCourseByCourseId({ path: { courseId: unref(courseId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}

export function useQueryExperimentById(experimentId: Ref<number | undefined>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['experiment', unref(experimentId)]),
    queryFn: () => getApiTeacherExperimentsByExperimentId({ path: { experimentId: unref(experimentId)! }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => {
      const id = unref(experimentId)
      const isValidId = id !== undefined && !Number.isNaN(id) && id > 0
      const explicitEnabled = options?.enable ? unref(options.enable) : true
      return isValidId && explicitEnabled
    }),
  })
}

export function useQueryExperimentStatistics(classExperimentId: Ref<number>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['experiment-statistics', unref(classExperimentId)]),
    queryFn: () => getApiTeacherStudentsClassesExperimentsStatistics({ query: { classExperimentId: unref(classExperimentId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}

export function useQueryStudentProcedures(studentUsername: Ref<string>, classExperimentId: Ref<number>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => ['student-procedures', unref(studentUsername), unref(classExperimentId)]),
    queryFn: () => getApiTeacherStudentsByStudentUsernameExperimentsProcedures({ path: { studentUsername: unref(studentUsername) }, query: { classExperimentId: unref(classExperimentId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}
