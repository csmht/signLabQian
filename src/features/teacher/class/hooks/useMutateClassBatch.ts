import { postApiTeacherClassBatch } from "@/core/api/generated"
import type { GetFirstParamsType } from "@/core/utils/typeUtils"
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import client from "@/core/api/config"

export function useCreateClassBatch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClassBatch>) => {
      const response = await postApiTeacherClassBatch({
        ...params,
        client,
      })
      return response.data?.data
    },
    onSuccess: () => {
      // Refresh class caches used by kept-alive list/detail pages
      queryClient.invalidateQueries({
        queryKey: ["classes-page"],
      })
      queryClient.invalidateQueries({
        queryKey: ["classes-all"],
      })
      queryClient.invalidateQueries({
        queryKey: ["class-by-code"],
      })
    },
  })
}
