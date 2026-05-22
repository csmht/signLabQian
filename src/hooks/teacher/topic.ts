import { teacherKeys } from '@/hooks/keys'
import { type Ref, unref, computed, ref } from 'vue'
import {
  getApiTeacherTopicsTemplate,
  postApiTeacherTags,
  deleteApiTeacherTagsByTagId,
  putApiTeacherTags,
  postApiTeacherTopics,
  putApiTeacherTopics,
  deleteApiTeacherTopicsByTopicId,
  deleteApiTeacherTopicsBatch,
  getApiTeacherTags,
  postApiTeacherTopicsQuery,
  getApiTeacherTopicsByTopicId,
  getApiTeacherTopicsStatistics,
  postApiTeacherTopicsUpload,
} from '@/core/api/generated'
import type { UpdateTagRequest } from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'
import { downloadFile } from '@/utils/file'

export function useDownloadTemplate() {
  return useMutation({
    mutationFn: async () => {
      const response = await getApiTeacherTopicsTemplate({
        client, responseType: 'blob',
        headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      })
      if (!(response.data instanceof Blob)) throw new Error('返回数据不是有效的文件格式')
      return response.data
    },
    onSuccess: (blob) => { downloadFile(blob, '题目导入模板.xlsx'); toast.success('模板文件已下载') },
  })
}

export function useCreateTag() {
  return useMutation({
    mutationFn: (params: { tagName: string; type: string }) => postApiTeacherTags({ body: params, client }),
    onSuccess: (response) => { toast.success('标签创建成功'); return response.data?.data },
  })
}

export function useDeleteTag() {
  return useMutation({
    mutationFn: (tagId: number) => deleteApiTeacherTagsByTagId({ path: { tagId }, client }),
    onSuccess: () => { toast.success('标签删除成功') },
  })
}

export function useUpdateTag() {
  return useMutation({
    mutationFn: (data: UpdateTagRequest) => putApiTeacherTags({ body: data, client }),
    onSuccess: () => { toast.success('标签更新成功') },
  })
}

export function useCreateTopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { type: number; content: string; choices?: string; correctAnswer: string; tagIds?: number[] }) =>
      postApiTeacherTopics({ body: data, client }),
    onSuccess: () => { toast.success('题目创建成功'); queryClient.invalidateQueries({ queryKey: teacherKeys.topics.all }) },
  })
}

export function useUpdateTopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { id: number; type?: number; content?: string; choices?: string; correctAnswer?: string; tagIds?: number[] }) =>
      putApiTeacherTopics({ body: data, client }),
    onSuccess: () => { toast.success('题目更新成功'); queryClient.invalidateQueries({ queryKey: teacherKeys.topics.all }) },
  })
}

export function useDeleteTopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (topicId: number) => deleteApiTeacherTopicsByTopicId({ path: { topicId }, client }),
    onSuccess: () => { toast.success('题目删除成功'); queryClient.invalidateQueries({ queryKey: teacherKeys.topics.all }) },
  })
}

export function useBatchDeleteTopics() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (topicIds: number[]) => deleteApiTeacherTopicsBatch({ body: { topicIds }, client }),
    onSuccess: () => { toast.success('批量删除成功'); queryClient.invalidateQueries({ queryKey: teacherKeys.topics.all }) },
  })
}

export function useQueryTags() {
  return useQuery({
    queryKey: teacherKeys.tags.list(),
    queryFn: () => getApiTeacherTags({ path: { type: '' }, client }),
    select: (response) => response.data?.data,
  })
}

export function useQueryTopicPage(initial: {
  current?: number; size?: number; type?: number; keyword?: string
  tagIds?: number[]; difficultyTagIds?: number[]; subjectTagIds?: number[]
  requireAllTags?: boolean; createdBy?: string
}) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const type = ref(initial.type)
  const keyword = ref(initial.keyword)
  const tagIds = ref(initial.tagIds)
  const difficultyTagIds = ref(initial.difficultyTagIds)
  const subjectTagIds = ref(initial.subjectTagIds)
  const requireAllTags = ref(initial.requireAllTags)
  const createdBy = ref(initial.createdBy)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.topics.page({ current: current.value, size: size.value, type: type.value, keyword: keyword.value, tagIds: tagIds.value, difficultyTagIds: difficultyTagIds.value, subjectTagIds: subjectTagIds.value, requireAllTags: requireAllTags.value, createdBy: createdBy.value })),
    queryFn: () => postApiTeacherTopicsQuery({
      body: { current: current.value, size: size.value, type: type.value, keyword: keyword.value, tagIds: tagIds.value, difficultyTagIds: difficultyTagIds.value, subjectTagIds: subjectTagIds.value, requireAllTags: requireAllTags.value, createdBy: createdBy.value },
      client,
    }),
    select: (response) => response.data?.data,
  })
  const topics = computed(() => query.data.value?.records || [])
  const total = computed(() => query.data.value?.total || 0)
  return { current, size, type, keyword, tagIds, difficultyTagIds, subjectTagIds, requireAllTags, createdBy, topics, total, query }
}

export function useQueryTopicById(topicId: Ref<number>) {
  return useQuery({
    queryKey: computed(() => teacherKeys.topics.detail(unref(topicId))),
    queryFn: () => getApiTeacherTopicsByTopicId({ path: { topicId: unref(topicId) }, client }),
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(topicId)),
  })
}

export function useQueryTopicStatistics() {
  return useQuery({
    queryKey: teacherKeys.topics.statistics(),
    queryFn: () => getApiTeacherTopicsStatistics({ client }),
    select: (response) => response.data?.data,
  })
}

export function useQueryAllTopics(filters?: {
  type?: number; keyword?: string; tagIds?: number[]; difficultyTagIds?: number[]
  subjectTagIds?: number[]; requireAllTags?: boolean; createdBy?: string
}) {
  const countQuery = useQuery({
    queryKey: teacherKeys.topics.count(filters),
    queryFn: () => postApiTeacherTopicsQuery({
      body: { current: 1, size: 1, type: filters?.type, keyword: filters?.keyword, tagIds: filters?.tagIds, difficultyTagIds: filters?.difficultyTagIds, subjectTagIds: filters?.subjectTagIds, requireAllTags: filters?.requireAllTags, createdBy: filters?.createdBy },
      client,
    }),
    select: (response) => response.data?.data?.total || 0,
  })
  const total = computed(() => countQuery.data.value || 0)
  const allQuery = useQuery({
    queryKey: computed(() => teacherKeys.topics.listAll(total.value, filters)),
    queryFn: () => postApiTeacherTopicsQuery({
      body: { current: 1, size: total.value, type: filters?.type, keyword: filters?.keyword, tagIds: filters?.tagIds, difficultyTagIds: filters?.difficultyTagIds, subjectTagIds: filters?.subjectTagIds, requireAllTags: filters?.requireAllTags, createdBy: filters?.createdBy },
      client,
    }),
    select: (response) => response.data?.data?.records || [],
    enabled: computed(() => total.value > 0),
  })
  const topics = computed(() => allQuery.data.value || [])
  const isLoading = computed(() => countQuery.isLoading.value || allQuery.isLoading.value)
  return { topics, total, isLoading, countQuery, allQuery }
}

export function useUploadTopics() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => postApiTeacherTopicsUpload({ body: { file }, client }),
    onSuccess: (response) => {
      const successCount = response.data?.data?.successCount as number | undefined
      const failCount = response.data?.data?.failCount as number | undefined
      let message = '题目上传成功'
      if (successCount !== undefined) message = `成功上传 ${successCount} 道题目`
      if (failCount !== undefined && failCount > 0) message += `，失败 ${failCount} 道`
      toast.success(message)
      queryClient.invalidateQueries({ queryKey: teacherKeys.topics.all })
    },
    onError: (error: Error) => { toast.error(`上传失败：${error.message}`) },
  })
}
