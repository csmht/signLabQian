/**
 * 课堂小测 Hooks
 */

import { type Ref, unref, computed } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import {
  postApiTeacherClassroomQuiz,
  postApiTeacherClassroomQuizByQuizIdStart,
  postApiTeacherClassroomQuizByQuizIdEnd,
  getApiTeacherClassroomQuizByQuizIdStatistics,
  getApiTeacherClassroomQuizByQuizIdStudentByStudentUsername,
  getApiTeacherClassroomQuizHistory,
} from '@/core/api/generated'
import type {
  CreateClassroomQuizRequest,
  ClassroomQuizStatisticsResponse,
  StudentClassroomQuizDetailResponse,
  ClassroomQuiz,
} from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

/**
 * 创建课堂小测
 */
export function useCreateClassroomQuiz() {
  return useMutation({
    mutationFn: (request: CreateClassroomQuizRequest) =>
      postApiTeacherClassroomQuiz({
        body: request,
        client,
      }),
    onSuccess: (response) => {
      const quizId = response.data?.data
      if (quizId) {
        toast.success('小测创建成功')
      }
    },
    onError: () => {
      toast.error('小测创建失败')
    },
  })
}

/**
 * 开始课堂小测
 */
export function useStartClassroomQuiz() {
  return useMutation({
    mutationFn: (quizId: number) =>
      postApiTeacherClassroomQuizByQuizIdStart({
        path: { quizId },
        client,
      }),
    onSuccess: () => {
      toast.success('小测已开始')
    },
    onError: () => {
      toast.error('开始小测失败')
    },
  })
}

/**
 * 结束课堂小测
 */
export function useEndClassroomQuiz() {
  return useMutation({
    mutationFn: (quizId: number) =>
      postApiTeacherClassroomQuizByQuizIdEnd({
        path: { quizId },
        client,
      }),
    onSuccess: () => {
      toast.success('小测已结束')
    },
    onError: () => {
      toast.error('结束小测失败')
    },
  })
}

/**
 * 查询小测统计信息
 */
export function useQueryClassroomQuizStatistics(
  quizId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['classroom-quiz-statistics', unref(quizId)]),
    queryFn: () =>
      getApiTeacherClassroomQuizByQuizIdStatistics({
        path: { quizId: unref(quizId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(quizId)),
  })
}

/**
 * 查询学生答题详情
 */
export function useQueryStudentQuizDetail(
  quizId: Ref<number | undefined>,
  studentUsername: Ref<string | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['student-quiz-detail', unref(quizId), unref(studentUsername)]),
    queryFn: () =>
      getApiTeacherClassroomQuizByQuizIdStudentByStudentUsername({
        path: {
          quizId: unref(quizId)!,
          studentUsername: unref(studentUsername)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(quizId) && !!unref(studentUsername)),
  })
}

/**
 * 查询历史小测列表
 */
export function useQueryClassroomQuizHistory(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['classroom-quiz-history', unref(classExperimentId)]),
    queryFn: () =>
      getApiTeacherClassroomQuizHistory({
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
export type { CreateClassroomQuizRequest, ClassroomQuizStatisticsResponse, StudentClassroomQuizDetailResponse, ClassroomQuiz }
