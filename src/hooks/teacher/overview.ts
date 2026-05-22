import { teacherKeys } from '@/hooks/keys'
import { type Ref, unref, computed } from 'vue'
import {
  getApiExcelTemplateClassCourseExperiments,
  postApiExcelImportClassCourseExperiments,
  postApiTeacherClassQuery,
  getApiTeacherExperiments,
  postApiTeacherCoursesQuery,
  getApiTeacherExperimentsClassExperiments,
  getApiAdminClassExperiments,
} from '@/core/api/generated'
import type { ClassExperimentListResponse } from '@/core/api/generated'
import { useQuery, useMutation } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'
import { downloadFile } from '@/utils/file'
import { UserManager } from '@/core/entity/UserManager'
import dayjs from 'dayjs'

const PREVIEW_LIMIT = 5

export function useDownloadClassCourseExperimentsTemplate() {
  return useMutation({
    mutationFn: async () => {
      const response = await getApiExcelTemplateClassCourseExperiments({
        client, responseType: 'blob',
        headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      })
      if (!(response.data instanceof Blob)) throw new Error('返回数据不是有效的文件格式')
      return response.data
    },
    onSuccess: (blob) => { downloadFile(blob, '班级课程实验导入模板.xlsx'); toast.success('模板文件已下载') },
  })
}

export interface ClassCourseExperimentsImportResult {
  successCount?: number; failCount?: number; totalCount?: number; message?: string
}

function isClassCourseExperimentsImportResult(data: unknown): data is ClassCourseExperimentsImportResult {
  if (typeof data !== 'object' || data === null) return false
  const obj = data as Record<string, unknown>
  return (
    (obj.successCount === undefined || typeof obj.successCount === 'number') &&
    (obj.failCount === undefined || typeof obj.failCount === 'number') &&
    (obj.totalCount === undefined || typeof obj.totalCount === 'number') &&
    (obj.message === undefined || typeof obj.message === 'string')
  )
}

function parseImportResponse(data: unknown): ClassCourseExperimentsImportResult {
  if (typeof data === 'string') {
    try { const parsed = JSON.parse(data); if (isClassCourseExperimentsImportResult(parsed)) return parsed } catch { return { message: data } }
  }
  if (isClassCourseExperimentsImportResult(data)) return data
  return { message: String(data) }
}

export function useImportClassCourseExperiments() {
  return useMutation({
    mutationFn: async (file: File) => {
      const response = await postApiExcelImportClassCourseExperiments({ body: { file }, client })
      return response.data
    },
    onSuccess: (data) => {
      const result = parseImportResponse(data)
      if (result.message) { toast.success(result.message) } else {
        toast.success(result.successCount ? `成功导入 ${result.successCount} 条记录` : '导入完成')
      }
      return result
    },
  })
}

export function useOverviewStatistics() {
  const courseQuery = useQuery({
    queryKey: teacherKeys.overview.courses(),
    queryFn: () => postApiTeacherCoursesQuery({ body: { pageable: false }, client }),
    select: (response) => {
      const records = response.data?.data?.records ?? []
      return { total: response.data?.data?.total ?? records.length, records: records.slice(0, PREVIEW_LIMIT) }
    },
  })
  const experimentQuery = useQuery({
    queryKey: teacherKeys.overview.experiments(),
    queryFn: () => getApiTeacherExperiments({ client }),
    select: (response) => {
      const records = response.data?.data ?? []
      return { total: records.length, records: records.slice(0, PREVIEW_LIMIT) }
    },
  })
  const classQuery = useQuery({
    queryKey: teacherKeys.overview.classes(),
    queryFn: () => postApiTeacherClassQuery({ body: { pageable: false }, client }),
    select: (response) => {
      const records = response.data?.data?.records ?? []
      return { total: records.length, records: records.slice(0, PREVIEW_LIMIT) }
    },
  })
  const isLoading = computed(() => courseQuery.isLoading.value || experimentQuery.isLoading.value || classQuery.isLoading.value)
  return {
    courses: computed(() => courseQuery.data.value),
    experiments: computed(() => experimentQuery.data.value),
    classes: computed(() => classQuery.data.value),
    isLoading,
    refetchAll: () => { courseQuery.refetch(); experimentQuery.refetch(); classQuery.refetch() },
  }
}

export function useClassExperimentOverview(params: { startDate?: Ref<string | undefined>; endDate?: Ref<string | undefined> } = {}) {
  const { startDate, endDate } = params
  const query = useQuery({
    queryKey: computed(() => teacherKeys.overview.classExperiment(unref(startDate), unref(endDate))),
    queryFn: () => {
      const isAdmin = UserManager.getUserInfo()?.role === 'admin'
      const queryParams = { startDate: unref(startDate), endDate: unref(endDate), pageable: false as const }
      return isAdmin
        ? getApiAdminClassExperiments({ query: queryParams, client })
        : getApiTeacherExperimentsClassExperiments({ query: queryParams, client })
    },
    select: (response) => response.data?.data?.records ?? [],
    enabled: computed(() => {
      if (!startDate && !endDate) return true
      if (startDate && !unref(startDate)) return false
      return true
    }),
  })
  return { query, experiments: computed(() => query.data.value ?? []), isLoading: query.isLoading, refetch: query.refetch }
}

export function getTodayDateString(): string { return dayjs(new Date()).format('YYYY-MM-DD') }

export function filterTodayExperiments(experiments: ClassExperimentListResponse[]): ClassExperimentListResponse[] {
  const today = getTodayDateString()
  return experiments.filter((exp) => { if (!exp.startTime) return false; return exp.startTime.split('T')[0] === today })
}

export function groupExperimentsByClass(experiments: ClassExperimentListResponse[]): Map<string, ClassExperimentListResponse[]> {
  const grouped = new Map<string, ClassExperimentListResponse[]>()
  experiments.forEach((exp) => {
    const codes = getClassCodes(exp)
    const targets = codes.length > 0 ? codes : ['unknown']
    targets.forEach((code) => { const existing = grouped.get(code) ?? []; grouped.set(code, [...existing, exp]) })
  })
  return grouped
}

export function groupExperimentsByExperiment(experiments: ClassExperimentListResponse[]): Map<number, ClassExperimentListResponse[]> {
  const grouped = new Map<number, ClassExperimentListResponse[]>()
  experiments.forEach((exp) => { const experimentId = exp.experimentId ?? 0; const existing = grouped.get(experimentId) ?? []; grouped.set(experimentId, [...existing, exp]) })
  return grouped
}

export function formatClassExperimentTime(exp: ClassExperimentListResponse): string {
  const parts: string[] = []
  if (exp.courseTime) parts.push(exp.courseTime)
  if (exp.startTime) parts.push(exp.startTime.split('T')[0] ?? '')
  return parts.join(' ')
}

export function getClassDisplayNames(exp: ClassExperimentListResponse): string {
  if (exp.classNames && exp.classNames.length > 0) return exp.classNames.join(' + ')
  return '未知班级'
}

export function getClassCodes(exp: ClassExperimentListResponse): string[] { return exp.classCodes ?? [] }
