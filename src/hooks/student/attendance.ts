import {
  getApiStudentAttendanceRecords,
  getApiStudentAttendanceStats,
} from '@/core/api/generated'
import client from '@/core/api/config'
import { useQuery } from '@tanstack/vue-query'
import { studentKeys } from '@/hooks/keys'

export function useQueryAttendanceRecords() {
  const query = useQuery({
    queryKey: studentKeys.attendance.records(),
    queryFn: () =>
      getApiStudentAttendanceRecords({
        client,
      }),
    select: (response) => response.data?.data ?? [],
  })

  return {
    records: query.data,
    query,
  }
}

export function useQueryAttendanceStats() {
  const query = useQuery({
    queryKey: studentKeys.attendance.stats(),
    queryFn: () =>
      getApiStudentAttendanceStats({
        client,
      }),
    select: (response) => response.data?.data,
  })

  return {
    stats: query.data,
    query,
  }
}
