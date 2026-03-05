/**
 * 学生实验步骤完成情况查询 Hook
 */

import { type Ref, unref, computed } from "vue";
import { getApiTeacherStudentsByStudentUsernameExperimentsByExperimentIdProcedures } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询学生在指定班级实验中的步骤完成情况
 * @param studentUsername 学生用户名
 * @param experimentId 实验 ID
 * @param classCode 班级编号
 * @param options 配置选项
 */
export function useQueryStudentProcedureCompletion(
  studentUsername: Ref<string | undefined>,
  experimentId: Ref<number | undefined>,
  classCode: Ref<string | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      "student-procedure-completion",
      unref(studentUsername),
      unref(experimentId),
      unref(classCode),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameExperimentsByExperimentIdProcedures({
        path: {
          studentUsername: unref(studentUsername)!,
          experimentId: unref(experimentId)!,
        },
        query: { classCode: unref(classCode)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(experimentId) &&
        !!unref(classCode),
    ),
  });
}
