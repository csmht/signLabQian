/**
 * 学生实验步骤完成情况查询 Hook
 */

import { type Ref, unref, computed } from "vue";
import { getApiTeacherStudentsByStudentUsernameExperimentsProcedures } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询学生在指定班级实验中的步骤完成情况
 * @param studentUsername 学生用户名
 * @param classExperimentId 班级实验 ID
 * @param options 配置选项
 */
export function useQueryStudentProcedureCompletion(
  studentUsername: Ref<string | undefined>,
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      "student-procedure-completion",
      unref(studentUsername),
      unref(classExperimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameExperimentsProcedures({
        path: {
          studentUsername: unref(studentUsername)!,
        },
        query: { classExperimentId: unref(classExperimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(classExperimentId),
    ),
  });
}
