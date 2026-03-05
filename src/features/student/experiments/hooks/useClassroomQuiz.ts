/**
 * 学生端课堂小测 Hooks
 */

import { type Ref, unref, computed } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import {
  getApiStudentClassroomQuizCurrent,
  postApiStudentClassroomQuizSubmit,
  getApiStudentClassroomQuizByQuizId,
  getApiStudentClassroomQuizHistory,
} from '@/core/api/generated'
import type {
  StudentClassroomQuizDetailResponse,
  SubmitClassroomQuizAnswerRequest,
} from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

/**
 * 查询当前进行中的小测
 */
export function useQueryCurrentQuiz(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['current-classroom-quiz', unref(classExperimentId)]),
    queryFn: () =>
      getApiStudentClassroomQuizCurrent({
        query: {
          classExperimentId: unref(classExperimentId)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
  })
}

/**
 * 提交小测答案
 */
export function useSubmitQuiz() {
  return useMutation({
    mutationFn: (request: SubmitClassroomQuizAnswerRequest & { classCode: string }) =>
      postApiStudentClassroomQuizSubmit({
        body: {
          quizId: request.quizId,
          answers: request.answers,
        },
        query: {
          classCode: request.classCode,
        },
        client,
      }),
    onSuccess: () => {
      toast.success('答案提交成功')
    },
    onError: () => {
      toast.error('答案提交失败')
    },
  })
}

/**
 * 查询已结束小测详情（含答案）
 */
export function useQueryQuizDetail(
  quizId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['quiz-detail', unref(quizId)]),
    queryFn: () =>
      getApiStudentClassroomQuizByQuizId({
        path: { quizId: unref(quizId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(quizId)),
  })
}

/**
 * 查询历史小测列表
 */
export function useQueryQuizHistory(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['quiz-history', unref(classExperimentId)]),
    queryFn: () =>
      getApiStudentClassroomQuizHistory({
        query: {
          classExperimentId: unref(classExperimentId)!,
        },
        client,
      }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
  })
}

// 类型导出
export type { StudentClassroomQuizDetailResponse, SubmitClassroomQuizAnswerRequest }
