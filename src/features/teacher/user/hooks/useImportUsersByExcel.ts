import { postApiExcelImportUsers } from "@/core/api/generated"
import client from "@/core/api/config"
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { toast } from "@/core/utils/toast"

/**
 * 批量导入用户
 */
export function useImportUsersByExcel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) =>
      postApiExcelImportUsers({
        body: {
          file,
        },
        client,
      }),
    onSuccess: (response) => {
      // API 返回的是字符串类型的用户详细信息
      const detail = response.data?.data as string | undefined

      let message = "用户导入成功"
      if (detail) {
        message = `${detail}`
      }

      toast.success(message)
      queryClient.invalidateQueries({
        queryKey: ["users"],
      })
    },
    onError: (error) => {
      toast.error(`导入失败：${error.message}`)
    },
  })
}
