import { getApiAuthUser } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"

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
