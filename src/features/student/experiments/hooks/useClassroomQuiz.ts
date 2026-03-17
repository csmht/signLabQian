/**
 * 学生端课堂小测 Hooks
 */

import { type Ref, unref, computed } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import {
  getApiStudentClassroomQuizByQuizId,
  getApiStudentClassroomQuizCurrent,
  postApiStudentClassroomQuizSubmit,
  getApiStudentClassroomQuizHistory,
} from '@/core/api/generated'
import type {
  StudentClassroomQuizDetailResponse,
  SubmitClassroomQuizAnswerRequest,
} from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

function isExpectedCurrentQuizError(error: unknown) {
  if (!(error instanceof Error)) {
    return false
  }

  const message = error.message
  return [
    '暂无小测',
    '没有进行中的小测',
    '小测未开始',
    '小测已结束',
    '班级实验',
    '不匹配',
  ].some(keyword => message.includes(keyword))
}

/**
 * 查询当前进行中的小测
 */
export function useQueryCurrentQuiz(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['current-classroom-quiz', unref(classExperimentId)]),
    queryFn: async () => {
      try {
        const response = await getApiStudentClassroomQuizCurrent({
          query: {
            classExperimentId: unref(classExperimentId)!,
          },
          client,
        })

        return response.data?.data
      } catch (error) {
        if (isExpectedCurrentQuizError(error)) {
          return undefined
        }

        throw error
      }
    },
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
    retry: false,
  })
}

/**
 * 查询小测详情（包含学生答案和参考答案）
 */
export function useQueryQuizDetail(
  quizId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['quiz-detail', unref(quizId)]),
    queryFn: () =>
      getApiStudentClassroomQuizByQuizId({
        path: {
          quizId: unref(quizId)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(quizId)),
  })
}

/**
 * 提交小测答案
 */
export function useSubmitQuiz() {
  return useMutation({
    mutationFn: (request: SubmitClassroomQuizAnswerRequest & { classExperimentId: number }) =>
      postApiStudentClassroomQuizSubmit({
        body: {
          quizId: request.quizId,
          answers: request.answers,
        },
        query: {
          classExperimentId: request.classExperimentId,
        },
        client,
      }),
    onSuccess: () => {
      toast.success('答案提交成功')
    },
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
