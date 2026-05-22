import { teacherKeys } from '@/hooks/keys'
import { type Ref, unref, computed } from 'vue'
import {
  postApiTeacherProcedureSubmissionsBySubmissionIdGrade,
  postApiStudentProcedureSubmissionsVideoByProcedureIdViewed,
  getApiTeacherProcedureSubmissionsClass,
  getApiTeacherProcedureSubmissionsBySubmissionId,
} from '@/core/api/generated'
import type { GetFirstParamsType } from '@/utils/type'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'

export function useGradeSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherProcedureSubmissionsBySubmissionIdGrade>) => {
      const response = await postApiTeacherProcedureSubmissionsBySubmissionIdGrade({ ...params, client })
      return response.data?.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.submissions.all })
      queryClient.invalidateQueries({ queryKey: teacherKeys.classExperiment.all })
    },
  })
}

export function useMarkVideoViewed() {
  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiStudentProcedureSubmissionsVideoByProcedureIdViewed>) => {
      const response = await postApiStudentProcedureSubmissionsVideoByProcedureIdViewed({ ...params, client })
      return response.data?.data
    },
  })
}

export function useQuerySubmissionsByClass(classExperimentId: Ref<number | undefined>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => teacherKeys.submissions.byClass(unref(classExperimentId))),
    queryFn: () => getApiTeacherProcedureSubmissionsClass({ query: { classExperimentId: unref(classExperimentId)! }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
  })
}

export function useQuerySubmissionById(submissionId: Ref<number>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => teacherKeys.submissions.detail(unref(submissionId))),
    queryFn: () => getApiTeacherProcedureSubmissionsBySubmissionId({ path: { submissionId: unref(submissionId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable)),
  })
}
