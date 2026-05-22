import { teacherKeys } from '@/hooks/keys'
import { type Ref, unref, computed } from 'vue'
import {
  getApiTeacherProceduresExtensions,
  postApiTeacherProceduresExtensions,
  postApiTeacherProceduresExtensionsByExperiment,
  putApiTeacherProceduresExtensionsById,
  deleteApiTeacherProceduresExtensionsById,
  postApiTeacherProceduresVideo,
  putApiTeacherProceduresVideo,
  postApiTeacherProceduresDataCollection,
  putApiTeacherProceduresDataCollection,
  postApiTeacherProceduresTopic,
  putApiTeacherProceduresTopic,
  deleteApiTeacherProceduresByProcedureId,
  postApiTeacherProceduresVideoInsert,
  postApiTeacherProceduresDataCollectionInsert,
  postApiTeacherProceduresTopicInsert,
  postApiTeacherVideosQuery,
  getApiTeacherProceduresExperimentByExperimentId,
  getApiTeacherProceduresVideoByProcedureId,
  getApiTeacherProceduresDataCollectionByProcedureId,
  getApiTeacherProceduresTopicByProcedureId,
} from '@/core/api/generated'
import type {
  GetFirstParamsType,
} from '@/utils/type'
import type { BatchExtendProcedureTimeRequest, BatchExtendByExperimentRequest } from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'

// --- Extensions ---

export function useQueryExtensions(params: Ref<{
  current?: number; size?: number; pageable?: boolean
  studentUsername?: string; teacherUsername?: string; experimentalProcedureId?: number
}>) {
  const current = computed(() => params.value.current ?? 1)
  const size = computed(() => params.value.size ?? 10)
  const pageable = computed(() => params.value.pageable ?? true)
  return useQuery({
    queryKey: computed(() => teacherKeys.procedures.extensions({
      current: current.value, size: size.value, pageable: pageable.value,
      studentUsername: params.value.studentUsername, teacherUsername: params.value.teacherUsername,
      experimentalProcedureId: params.value.experimentalProcedureId,
    })),
    queryFn: () => getApiTeacherProceduresExtensions({
      client,
      query: { current: current.value, size: size.value, pageable: pageable.value, studentUsername: params.value.studentUsername, teacherUsername: params.value.teacherUsername, experimentalProcedureId: params.value.experimentalProcedureId },
    }),
    select: (res) => res.data?.data,
  })
}

export function useBatchExtendByProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: BatchExtendProcedureTimeRequest) => postApiTeacherProceduresExtensions({ body: data, client }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.extensionsRoot() }) },
  })
}

export function useBatchExtendByExperiment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: BatchExtendByExperimentRequest) => postApiTeacherProceduresExtensionsByExperiment({ body: data, client }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.extensionsRoot() }) },
  })
}

export function useUpdateExtension() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: { id: number; extendedMinutes: number }) => putApiTeacherProceduresExtensionsById({ client, path: { id: params.id }, query: { extendedMinutes: params.extendedMinutes } }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.extensionsRoot() }) },
  })
}

export function useDeleteExtension() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteApiTeacherProceduresExtensionsById({ client, path: { id } }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.extensionsRoot() }) },
  })
}

// --- Procedure CRUD ---

export function useCreateVideoProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresVideo>) => {
      const response = await postApiTeacherProceduresVideo({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useUpdateVideoProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherProceduresVideo>) => {
      const response = await putApiTeacherProceduresVideo({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useCreateDataCollectionProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresDataCollection>) => {
      const response = await postApiTeacherProceduresDataCollection({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useUpdateDataCollectionProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherProceduresDataCollection>) => {
      const response = await putApiTeacherProceduresDataCollection({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useCreateTopicProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresTopic>) => {
      const response = await postApiTeacherProceduresTopic({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useUpdateTopicProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherProceduresTopic>) => {
      const response = await putApiTeacherProceduresTopic({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useDeleteProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof deleteApiTeacherProceduresByProcedureId>) => {
      const response = await deleteApiTeacherProceduresByProcedureId({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

// --- Procedure Insert ---

export function useInsertVideoProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresVideoInsert>) => {
      const response = await postApiTeacherProceduresVideoInsert({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useInsertDataCollectionProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresDataCollectionInsert>) => {
      const response = await postApiTeacherProceduresDataCollectionInsert({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

export function useInsertTopicProcedure() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProceduresTopicInsert>) => {
      const response = await postApiTeacherProceduresTopicInsert({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: teacherKeys.procedures.all }) },
  })
}

// --- Query Videos ---

export function useQueryVideosAll() {
  return useQuery({
    queryKey: teacherKeys.videos.list(),
    queryFn: async () => {
      const response = await postApiTeacherVideosQuery({ client, body: { pageable: false } })
      return response.data?.data
    },
    select: (response) => {
      if (Array.isArray(response)) return response
      if (response?.records) return response.records
      return []
    },
  })
}

// --- Query Procedures ---

export function useQueryProceduresByExperiment(
  experimentId: Ref<number | undefined>,
  options?: { enabled?: Ref<boolean>; classExperimentId?: Ref<number | undefined> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.procedures.byExperiment(unref(experimentId), unref(options?.classExperimentId))),
    queryFn: () => getApiTeacherProceduresExperimentByExperimentId({ path: { experimentId: unref(experimentId)! }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => {
      const id = unref(experimentId)
      const isValidId = id !== undefined && !Number.isNaN(id) && id > 0
      const explicitEnabled = options?.enabled ? unref(options.enabled) : true
      return isValidId && explicitEnabled
    }),
  })
}

export function useQueryProcedureById(procedureId: Ref<number | undefined>, procedureType: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => teacherKeys.procedures.detail(unref(procedureId), unref(procedureType))),
    queryFn: async () => {
      const id = unref(procedureId)!
      const type = unref(procedureType)
      if (type === 1) return getApiTeacherProceduresVideoByProcedureId({ path: { procedureId: id }, client })
      if (type === 2) return getApiTeacherProceduresDataCollectionByProcedureId({ path: { procedureId: id }, client })
      if (type === 3 || type === 5) return getApiTeacherProceduresTopicByProcedureId({ path: { procedureId: id }, client })
      throw new Error(`Unsupported procedure type: ${type}`)
    },
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(procedureId) && !!unref(procedureType)),
  })
}
