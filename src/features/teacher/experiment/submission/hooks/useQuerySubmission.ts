import {
  getApiTeacherProcedureSubmissionsClass,
  getApiTeacherProcedureSubmissionsBySubmissionId,
} from "@/core/api/generated";
import { type Ref, unref, computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询班级的步骤提交列表
 */
export function useQuerySubmissionsByClass(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => ["submissions", "class", unref(classExperimentId)]),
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

/**
 * 查询单个提交详情
 */
export function useQuerySubmissionById(
  submissionId: Ref<number>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => ["submission", unref(submissionId)]),
    queryFn: () =>
      getApiTeacherProcedureSubmissionsBySubmissionId({
        path: { submissionId: unref(submissionId) },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  });
}
