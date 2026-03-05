/**
 * 学生步骤提交查询 Hooks
 */

import { type Ref, unref, computed } from "vue";
import { getApiTeacherProcedureSubmissionsClassByClassCode } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询班级下所有学生的步骤提交
 * @param classCode 班级编号
 * @param options 配置选项
 */
export function useQueryStudentSubmissions(
  classCode: Ref<string | undefined>,
  options?: {
    enable?: Ref<boolean>
    experimentId?: Ref<number | undefined>
  },
) {
  return useQuery({
    queryKey: computed(() => ["student-submissions", unref(classCode), unref(options?.experimentId)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsClassByClassCode({
        path: { classCode: unref(classCode)! },
        query: options?.experimentId ? { experimentId: unref(options.experimentId) } : {},
        client,
      }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(options?.enable) && !!unref(classCode)),
  });
}
