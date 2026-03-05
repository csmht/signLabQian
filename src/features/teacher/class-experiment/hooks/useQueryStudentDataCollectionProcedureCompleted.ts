/**
 * 查询学生数据收集步骤完成情况
 */

import { type Ref, unref, computed } from 'vue'
import { getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted } from '@/core/api/generated'
import { useQuery } from '@tanstack/vue-query'
import client from '@/core/api/config'

/**
 * 查询学生在指定班级的数据收集步骤完成情况
 * @param studentUsername 学生用户名
 * @param procedureId 步骤 ID
 * @param courseId 课程 ID
 * @param experimentId 实验 ID
 * @param options 配置选项
 */
export function useQueryStudentDataCollectionProcedureCompleted(
  studentUsername: Ref<string | undefined>,
  procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>,
  experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      'student-data-collection-procedure-completed',
      unref(studentUsername),
      unref(procedureId),
      unref(courseId),
      unref(experimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted({
        path: {
          studentUsername: unref(studentUsername)!,
          procedureId: unref(procedureId)!,
        },
        query: {
          courseId: unref(courseId)!,
          experimentId: unref(experimentId)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(procedureId) &&
        !!unref(courseId) &&
        !!unref(experimentId),
    ),
  })
}
