import { postApiTeacherTopicsUpload } from "@/core/api/generated"
import client from "@/core/api/config"
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { toast } from "@/core/utils/toast"

/**
 * Excel 批量上传题目
 */
export function useUploadTopics() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) =>
      postApiTeacherTopicsUpload({
        body: {
          file,
        },
        client,
      }),
    onSuccess: (response) => {
      const successCount = response.data?.data?.successCount as number | undefined
      const failCount = response.data?.data?.failCount as number | undefined

      let message = "题目上传成功"
      if (successCount !== undefined) {
        message = `成功上传 ${successCount} 道题目`
      }
      if (failCount !== undefined && failCount > 0) {
        message += `，失败 ${failCount} 道`
      }

      toast.success(message)
      queryClient.invalidateQueries({
        queryKey: ["topics"],
      })
    },
    onError: (error) => {
      toast.error(`上传失败：${error.message}`)
    },
  })
}
