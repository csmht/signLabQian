import { type Ref, unref, computed } from "vue";
import { getApiTeacherStudentsClassesExperimentsStatistics } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询班级实验统计信息
 */
export function useQueryExperimentStatistics(
  classExperimentId: Ref<number>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => ["experiment-statistics", unref(classExperimentId)]),
    queryFn: () =>
      getApiTeacherStudentsClassesExperimentsStatistics({
        query: {
          classExperimentId: unref(classExperimentId),
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  });
}
