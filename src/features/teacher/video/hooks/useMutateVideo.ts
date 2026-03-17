import { deleteApiTeacherVideosByVideoId, postApiTeacherVideosUpload } from "@/core/api/generated"
import { useMutation, useQueryClient, type QueryClient } from "@tanstack/vue-query"
import client from "@/core/api/config"
import { toast } from "@/core/utils/toast"

function invalidateVideoQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({
    queryKey: ["videos-page"],
  })
  queryClient.invalidateQueries({
    queryKey: ["videos-all"],
  })
  queryClient.invalidateQueries({
    queryKey: ["video-detail"],
  })
}

/**
 * 上传视频
 */
export function useUploadVideo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      file: File
    } & Partial<Omit<import('@/core/api/generated').PostApiTeacherVideosUploadData['query'], 'title'>> & {
      title: string
    }) => {
      const { file, title, description } = params

      // ✅ 只使用 API 支持的字段
      return await postApiTeacherVideosUpload({
        body: { file },
        query: { title, description },
        client,
      })
    },
    onSuccess: () => {
      toast.success("视频上传成功")
      invalidateVideoQueries(queryClient)
    },
  })
}

/**
 * 删除视频
 */
export function useDeleteVideo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (videoId: number) => {
      return await deleteApiTeacherVideosByVideoId({
        path: { videoId },
        client,
      })
    },
    onSuccess: () => {
      toast.success("视频删除成功")
      invalidateVideoQueries(queryClient)
    },
  })
}
