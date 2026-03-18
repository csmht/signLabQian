import { type Ref, unref, computed } from "vue";
import { getApiTeacherProcedureSubmissionsClass } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 根据班级实验 ID 查询提交记录列表
 */
export function useQueryCourseSubmissions(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => ["courses", "submissions", unref(classExperimentId)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsClass({
        query: { classExperimentId: unref(classExperimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () => !!unref(options?.enable) && !!unref(classExperimentId),
    ),
  });
}
