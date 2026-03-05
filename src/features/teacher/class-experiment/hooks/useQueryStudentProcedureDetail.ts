/**
 * 学生步骤详情查询 Hooks
 */

import {
  getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresByProcedureId,
  getApiTeacherStudentsByStudentUsernameProceduresByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresByProcedureIdCompleted,
} from '@/core/api/generated'
import { type Ref, unref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import client from '@/core/api/config'

export type ProcedureType = 'video' | 'data-collection' | 'topic' | 'timed-quiz'
export type ProcedureStatus = 'completed' | 'uncompleted'

/**
 * 查询学生步骤详情（支持所有步骤类型）
 */
export function useQueryStudentProcedureDetail(
  studentUsername: Ref<string>,
  procedureId: Ref<number>,
  courseId: Ref<string>,
  experimentId: Ref<number>,
  procedureType: ProcedureType,
  status: ProcedureStatus,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => ['student-procedure-detail', unref(studentUsername), unref(procedureId), procedureType, status]),
    queryFn: () => {
      // 根据步骤类型和状态调用不同的 API
      const apiMap = {
        'video-completed': getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdCompleted,
        'video-uncompleted': getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdUncompleted,
        'data-collection-completed': getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted,
        'data-collection-uncompleted': getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdUncompleted,
        'topic-completed': getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted,
        'topic-uncompleted': getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdUncompleted,
        'timed-quiz-completed': getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdCompleted,
        'timed-quiz-uncompleted': getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdUncompleted,
      }


      const apiFn = apiMap[`${procedureType}-${status}`]
      if (!apiFn) {
        throw new Error(`Unsupported procedure type: ${procedureType} or status: ${status}`)
      }

      return apiFn({
        path: { studentUsername: unref(studentUsername), procedureId: unref(procedureId) },
        query: { courseId: unref(courseId), experimentId: unref(experimentId) },
        client,
      })
    },
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable) && !!unref(studentUsername) && !!unref(procedureId) && !!unref(courseId) && !!unref(experimentId)),
  })
}

/**
 * 查询学生步骤完成详情（通用 API，用于批改时查看详情）
 * @param studentUsername 学生用户名
 * @param procedureId 步骤 ID
 * @param classCode 班级编号
 * @param options 配置选项
 */
export function useQueryStudentProcedureCompletionDetail(
  studentUsername: Ref<string | undefined>,
  procedureId: Ref<number | undefined>,
  classCode: Ref<string | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      'student-procedure-completion-detail',
      unref(studentUsername),
      unref(procedureId),
      unref(classCode),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresByProcedureId({
        path: {
          studentUsername: unref(studentUsername)!,
          procedureId: unref(procedureId)!,
        },
        query: { classCode: unref(classCode)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(procedureId) &&
        !!unref(classCode),
    ),
  })
}

/**
 * 查询学生未提交的步骤详情
 * @param studentUsername 学生用户名
 * @param procedureId 步骤 ID
 * @param courseId 课程 ID
 * @param experimentId 实验 ID
 * @param options 配置选项
 */
export function useQueryStudentProcedureUncompleted(
  studentUsername: Ref<string | undefined>,
  procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>,
  experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      'student-procedure-uncompleted',
      unref(studentUsername),
      unref(procedureId),
      unref(courseId),
      unref(experimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresByProcedureIdUncompleted({
        path: {
          studentUsername: unref(studentUsername)!,
          procedureId: unref(procedureId)!,
        },
        query: {
          courseId: unref(courseId)!,
          experimentId: unref(experimentId)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(procedureId) &&
        !!unref(courseId) &&
        !!unref(experimentId),
    ),
  })
}

/**
 * 查询学生已提交的步骤详情（带答案）
 * @param studentUsername 学生用户名
 * @param procedureId 步骤 ID
 * @param courseId 课程 ID
 * @param experimentId 实验 ID
 * @param options 配置选项
 */
export function useQueryStudentProcedureCompleted(
  studentUsername: Ref<string | undefined>,
  procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>,
  experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => [
      'student-procedure-completed',
      unref(studentUsername),
      unref(procedureId),
      unref(courseId),
      unref(experimentId),
    ]),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresByProcedureIdCompleted({
        path: {
          studentUsername: unref(studentUsername)!,
          procedureId: unref(procedureId)!,
        },
        query: {
          courseId: unref(courseId)!,
          experimentId: unref(experimentId)!,
        },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(
      () =>
        !!unref(options?.enable) &&
        !!unref(studentUsername) &&
        !!unref(procedureId) &&
        !!unref(courseId) &&
        !!unref(experimentId),
    ),
  })
}
