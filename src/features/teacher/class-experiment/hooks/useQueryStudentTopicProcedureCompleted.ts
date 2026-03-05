/**
 * 查询学生题库步骤完成情况
 */

import { type Ref, unref, computed } from 'vue'
import { getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted } from '@/core/api/generated'
import { useQuery } from '@tanstack/vue-query'
import client from '@/core/api/config'

/**
 * 查询学生在指定班级的题库步骤完成情况
 * @param studentUsername 学生用户名
 * @param procedureId 步骤 ID
 * @param courseId 课程 ID
 * @param experimentId 实验 ID
 * @param options 配置选项
 */
export function useQueryStudentTopicProcedureCompleted(
  studentUsername: Ref<string | undefined>,
  procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>,
  experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      'student-topic-procedure-completed',
      unref(studentUsername),
      unref(procedureId),
      unref(courseId),
      unref(experimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted({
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
