import { getApiAuthUser } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"

/**
 * 获取当前用户信息
 */
export function useGetCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () =>
      getApiAuthUser({
        client,
      }),
    select: (res) => res.data?.data,
  })
}
