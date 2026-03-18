/**
 * 学生步骤提交查询 Hooks
 */

import { type Ref, unref, computed } from "vue";
import { getApiTeacherProcedureSubmissionsClass } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询班级下所有学生的步骤提交
 * @param classExperimentId 班级实验 ID
 * @param options 配置选项
 */
export function useQueryStudentSubmissions(
  classExperimentId: Ref<number | undefined>| number | undefined,
) {
  return useQuery({
    queryKey: computed(() => ["student-submissions", unref(classExperimentId)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsClass({
        query: { classExperimentId: unref(classExperimentId)! },
        client,
      }),
    select: (res) => res.data?.data || [],
    enabled: computed(
      () => !!unref(classExperimentId),
    ),
  });
}
