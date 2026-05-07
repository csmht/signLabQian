import { getApiTeacherStudents } from '@/core/api/generated'
import client from '@/core/api/config'
import type { GetApiQueryParamsType } from '@/utils/type'
import { useQuery } from '@tanstack/vue-query'

function useQueryStudentsBase(queryParams?: GetApiQueryParamsType<typeof getApiTeacherStudents>) {
  return useQuery({
    queryKey: ['students'],
    queryFn: () => getApiTeacherStudents({ query: queryParams, client }),
    select: (res) => res.data?.data,
  })
}

export function useQueryStudentsAll() {
  return useQueryStudentsBase()
}
