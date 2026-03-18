import { type Ref, unref, computed } from "vue";
import { getApiTeacherStudentsByStudentUsernameExperimentsProcedures } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询学生的实验步骤完成情况
 */
export function useQueryStudentProcedures(
  studentUsername: Ref<string>,
  classExperimentId: Ref<number>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      "student-procedures",
      unref(studentUsername),
      unref(classExperimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameExperimentsProcedures({
        path: {
          studentUsername: unref(studentUsername),
        },
        query: {
          classExperimentId: unref(classExperimentId),
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  });
}
