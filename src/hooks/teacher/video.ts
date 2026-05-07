import { computed, ref, type Ref } from 'vue'
import {
  postApiTeacherVideosQuery,
  deleteApiTeacherVideosByVideoId,
  postApiTeacherVideosUpload,
} from '@/core/api/generated'
import type { GetApiParamsTypeBase } from '@/utils/type'
import type { QueryOptions } from '@/features/shared/types/UseQueryOptions'
import type { VideoUploadResponse } from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'

function useQueryVideoBase(
  queryParams: GetApiParamsTypeBase<typeof postApiTeacherVideosQuery, 'body'> | Ref<GetApiParamsTypeBase<typeof postApiTeacherVideosQuery, 'body'>>,
  options: QueryOptions,
) {
  return useQuery({
    queryKey: options.queryKey,
    queryFn: () => postApiTeacherVideosQuery({ body: typeof queryParams === 'object' && 'value' in queryParams ? queryParams.value : queryParams, client }),
    select: (response) => response.data?.data,
  })
}

export function useQueryVideoPage(initial: { current?: number; size?: number; fileName?: string }) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const fileName = ref(initial.fileName || '')
  const queryParams = computed(() => ({
    current: current.value, size: size.value, pageable: true,
    ...(fileName.value && { originalFileName: fileName.value }),
  }))
  const query = useQueryVideoBase(queryParams, { queryKey: computed(() => ['videos-page', current.value, size.value, fileName.value]) })
  const videos = computed(() => query.data.value?.records || [])
  const total = computed(() => query.data.value?.total || 0)
  return { current, size, fileName, videos, total, query }
}

export function useQueryVideoAll() {
  const query = useQueryVideoBase({ pageable: false }, { queryKey: ['videos-all'] })
  return { query }
}

export function useQueryVideoDetail(videoId: Ref<number | string>) {
  const query = useQuery({
    queryKey: computed(() => ['video-detail', videoId.value]),
    queryFn: () => postApiTeacherVideosQuery({ body: { pageable: false }, client }),
    select: (response) => {
      let videos: VideoUploadResponse[] = []
      if (Array.isArray(response.data?.data)) videos = response.data.data
      else if (response.data?.data?.records) videos = response.data.data.records
      return videos.find((v: VideoUploadResponse) => v.id === Number(videoId.value))
    },
    enabled: computed(() => !!videoId.value),
  })
  return { video: computed(() => query.data.value), query }
}

function invalidateVideoQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ['videos-page'] })
  queryClient.invalidateQueries({ queryKey: ['videos-all'] })
  queryClient.invalidateQueries({ queryKey: ['video-detail'] })
}

export function useUploadVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: {
      file: File
    } & Partial<Omit<import('@/core/api/generated').PostApiTeacherVideosUploadData['query'], 'title'>> & { title: string }) => {
      const { file, title, description } = params
      return await postApiTeacherVideosUpload({ body: { file }, query: { title, description }, client })
    },
    onSuccess: () => { toast.success('视频上传成功'); invalidateVideoQueries(queryClient) },
  })
}

export function useDeleteVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (videoId: number) => await deleteApiTeacherVideosByVideoId({ path: { videoId }, client }),
    onSuccess: () => { toast.success('视频删除成功'); invalidateVideoQueries(queryClient) },
  })
}

export { useQueryVideoPlayKey } from '@/hooks/shared'
