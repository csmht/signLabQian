import { ref, computed, type Ref, unref } from 'vue'
import {
  postApiTeacherClass,
  putApiTeacherClassByClassCode,
  deleteApiTeacherClassByClassCode,
  postApiTeacherClassBatch,
  postApiExcelImportStudentsWithClasses,
  postApiTeacherClassBindExperiment,
  postApiTeacherClassUnbindExperimentByExperimentId,
  postApiTeacherClassByClassCodeBindStudents,
  postApiTeacherClassByClassCodeUnbindStudents,
  postApiTeacherClassQuery,
  getApiTeacherClassCodeByClassCode,
  getApiTeacherExperimentsByClassByClassCode,
  postApiTeacherClassByClassCodeStudents,
  getApiExcelTemplateStudentsWithClasses,
} from '@/core/api/generated'
import type {
  GetFirstParamsType,
} from '@/utils/type'
import type { GetApiParamsTypeBase } from '@/utils/type'
import type { QueryOptions } from '@/features/shared/types/UseQueryOptions'
import type { ClassExperimentMapResponse, ExperimentInfo } from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'
import { downloadFile } from '@/utils/file'
import { teacherKeys } from '@/hooks/keys'

function invalidateClassQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: teacherKeys.classes.all })
}

export function useCreateClass() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClass>) => {
      const response = await postApiTeacherClass({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateClassQueries(queryClient) },
  })
}

export function useUpdateClass() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherClassByClassCode>) => {
      const response = await putApiTeacherClassByClassCode({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateClassQueries(queryClient) },
  })
}

export function useDeleteClass() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof deleteApiTeacherClassByClassCode>) => {
      const response = await deleteApiTeacherClassByClassCode({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateClassQueries(queryClient) },
  })
}

export function useCreateClassBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassBatch>) => {
      const response = await postApiTeacherClassBatch({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { invalidateClassQueries(queryClient) },
  })
}

export interface ImportResult {
  successCount?: number
  failCount?: number
  totalCount?: number
  message?: string
}

function isImportResult(data: unknown): data is ImportResult {
  if (typeof data !== 'object' || data === null) return false
  const obj = data as Record<string, unknown>
  return (
    (obj.successCount === undefined || typeof obj.successCount === 'number') &&
    (obj.failCount === undefined || typeof obj.failCount === 'number') &&
    (obj.totalCount === undefined || typeof obj.totalCount === 'number') &&
    (obj.message === undefined || typeof obj.message === 'string')
  )
}

function parseImportResponse(data: unknown): ImportResult {
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      if (isImportResult(parsed)) return parsed
    } catch {
      return { message: data }
    }
  }
  if (isImportResult(data)) return data
  return { message: String(data) }
}

export function useImportStudentsByExcel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const response = await postApiExcelImportStudentsWithClasses({ body: { file }, client })
      return response.data
    },
    onSuccess: (data) => {
      const result = parseImportResponse(data)
      invalidateClassQueries(queryClient)
      if (result.message) {
        toast.success(result.message)
      } else {
        toast.success(result.successCount ? `成功导入 ${result.successCount} 名学生` : '导入完成')
      }
      return result
    },
  })
}

export function useBindExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassBindExperiment>) => {
      const response = await postApiTeacherClassBindExperiment({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.classes.all }) },
  })
}

export function useUnbindExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassUnbindExperimentByExperimentId>) => {
      const response = await postApiTeacherClassUnbindExperimentByExperimentId({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.classes.all }) },
  })
}

export function useBindStudents() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassByClassCodeBindStudents>) => {
      const response = await postApiTeacherClassByClassCodeBindStudents({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.classes.all }) },
  })
}

export function useUnbindStudents() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassByClassCodeUnbindStudents>) => {
      const response = await postApiTeacherClassByClassCodeUnbindStudents({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.classes.all }) },
  })
}

function useQueryClassBase(
  queryParams: GetApiParamsTypeBase<typeof postApiTeacherClassQuery, 'body'>,
  options: QueryOptions,
) {
  return useQuery({
    queryKey: options.queryKey,
    queryFn: () => postApiTeacherClassQuery({ body: queryParams, client }),
    select: (res) => res.data?.data,
  })
}

export function useQueryClassAll() {
  const query = useQueryClassBase({ pageable: false }, { queryKey: teacherKeys.classes.list() })
  return { query }
}

export function useQueryClassPage(initial: { current?: number; size?: number }) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 20)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.classes.page(current.value, size.value)),
    queryFn: () =>
      postApiTeacherClassQuery({ body: { pageable: true, current: current.value, size: size.value }, client }),
    select: (res) => res.data?.data,
  })
  return { current, size, query }
}

function useQueryClassByCodeBase(classCode: Ref<string>, options: QueryOptions) {
  return useQuery({
    queryKey: options.queryKey,
    queryFn: () => getApiTeacherClassCodeByClassCode({ path: { classCode: unref(classCode) }, client }),
    select: (res) => res.data?.data,
  })
}

export function useQueryClassByCode(classCode: Ref<string>) {
  const query = useQueryClassByCodeBase(classCode, {
    queryKey: computed(() => teacherKeys.classes.byCode(unref(classCode))),
  })
  return { query }
}

export function useQueryClassExperimentDetail(classCode: Ref<string>, experimentId: Ref<string> | string) {
  const experimentIdRef = computed(() =>
    typeof experimentId === 'string' ? experimentId : unref(experimentId)
  )
  return useQuery({
    queryKey: computed(() => teacherKeys.classes.experimentDetail(unref(classCode), experimentIdRef.value)),
    queryFn: async () => {
      const response = await getApiTeacherClassCodeByClassCode({ path: { classCode: unref(classCode)! }, client })
      const experiments = response.data?.data?.experiments || []
      return experiments.find((exp: ExperimentInfo) => String(exp.experimentId) === experimentIdRef.value) || null
    },
    enabled: computed(() => !!unref(classCode) && !!experimentIdRef.value),
  })
}

export function useQueryClassExperiments(classCode: Ref<string | undefined>) {
  const current = ref(1)
  const size = ref(10)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.classes.experiments(unref(classCode))),
    queryFn: () => getApiTeacherClassCodeByClassCode({ path: { classCode: unref(classCode)! }, client }),
    select: (res) => res.data?.data?.experiments || [],
    enabled: computed(() => !!unref(classCode)),
  })
  return { current, size, query }
}

export function useQueryClassExperimentsGroupedByCourse(classCode: Ref<string | undefined>) {
  const query = useQuery({
    queryKey: computed(() => teacherKeys.classes.experimentsGrouped(unref(classCode))),
    queryFn: () => getApiTeacherExperimentsByClassByClassCode({ path: { classCode: unref(classCode) || '' }, client }),
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(classCode)),
  })
  return { query }
}

export function toCourseGroups(data: ClassExperimentMapResponse | undefined) {
  const courseExperiments = data?.courseExperiments
  if (!courseExperiments) return []
  return Object.entries(courseExperiments).map(([courseId, value]) => ({
    courseId,
    courseCode: value?.courseCode,
    courseInfo: value?.detail?.courseInfo,
    experiments: value?.detail?.experiments || [],
  }))
}

export function useQueryStudentList(initial: {
  current?: number; size?: number; classCode?: string; pageable?: boolean
}) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const searchKeyword = ref('')
  const classCode = ref(initial.classCode ?? '')
  const pageable = ref(initial.pageable ?? true)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.classes.studentsPage(unref(classCode), current.value, size.value, searchKeyword.value)),
    queryFn: () =>
      postApiTeacherClassByClassCodeStudents({
        path: { classCode: unref(classCode)! },
        body: { current: current.value, size: size.value, studentUsername: searchKeyword.value || undefined, pageable: pageable.value },
        client,
      }),
    select: (response) => ({ records: response.data?.data?.records || [], total: response.data?.data?.total || 0 }),
    enabled: computed(() => Boolean(unref(classCode))),
  })
  return {
    current, size, searchKeyword,
    students: computed(() => query.data.value?.records || []),
    total: computed(() => query.data.value?.total || 0),
    isLoading: query.isLoading, classCode, pageable, query,
  }
}

export function useDownloadExcelTemplate() {
  return useMutation({
    mutationFn: async () => {
      const response = await getApiExcelTemplateStudentsWithClasses({
        client, responseType: 'blob',
        headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      })
      if (!(response.data instanceof Blob)) throw new Error('返回数据不是有效的文件格式')
      return response.data
    },
    onSuccess: (blob) => {
      downloadFile(blob, '学生导入模板.xlsx')
      toast.success('模板文件已下载')
    },
  })
}
