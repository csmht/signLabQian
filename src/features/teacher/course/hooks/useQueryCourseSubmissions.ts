import { type Ref, unref, computed } from "vue";
import { getApiTeacherProcedureSubmissionsClassByClassCode } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 根据班级编号查询该班级的提交记录列表
 */
export function useQueryCourseSubmissions(
  classCode: Ref<string>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => ["courses", "submissions", unref(classCode)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsClassByClassCode({
        path: { classCode: unref(classCode) },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  });
}
