import { type Ref, unref, computed } from 'vue'
import { getApiStudentGrades, getApiStudentGradesByGradeId } from '@/core/api/generated'
import client from '@/core/api/config'
import { useQuery } from '@tanstack/vue-query'
import { studentKeys } from '@/hooks/keys'

export function useQueryGrades() {
  const query = useQuery({
    queryKey: studentKeys.grades.list(),
    queryFn: () =>
      getApiStudentGrades({
        client,
      }),
    select: (response) => response.data?.data ?? [],
  })

  return {
    grades: query.data,
    query,
  }
}

export function useQueryGradeDetail(gradeId: Ref<number>) {
  const query = useQuery({
    queryKey: computed(() => studentKeys.grades.detail(unref(gradeId))),
    queryFn: () =>
      getApiStudentGradesByGradeId({
        path: { gradeId: unref(gradeId) },
        client,
      }),
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(gradeId)),
  })

  return {
    grade: query.data,
    query,
  }
}
