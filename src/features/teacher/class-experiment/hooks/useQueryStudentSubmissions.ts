/**
 * 学生步骤提交查询 Hooks
 */

import { type Ref, unref, computed } from "vue";
import { getApiTeacherProcedureSubmissionsCourseByCourseId } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询课程下所有学生的步骤提交
 * @param courseId 课程 ID
 * @param experimentId 实验 ID（可选，用于筛选特定实验的提交）
 * @param options 配置选项
 */
export function useQueryStudentSubmissions(
  courseId: Ref<string | undefined>,
  options?: {
    enable?: Ref<boolean>
    experimentId?: Ref<number | undefined>
  },
) {
  return useQuery({
    queryKey: computed(() => ["student-submissions", unref(courseId), unref(options?.experimentId)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsCourseByCourseId({
        path: { courseId: unref(courseId)! },
        query: options?.experimentId ? { experimentId: String(unref(options.experimentId)) } : {},
        client,
      }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(options?.enable) && !!unref(courseId)),
  });
}
