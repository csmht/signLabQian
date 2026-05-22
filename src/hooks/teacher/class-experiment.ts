import { type Ref, unref, computed } from 'vue'
import {
  postApiTeacherProcedureSubmissionsBySubmissionIdGrade,
  postApiTeacherClassQuery,
  postApiTeacherClassByClassCodeStudents,
  getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdCompleted,
  getApiTeacherProcedureSubmissionsBySubmissionId,
  getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdUncompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdCompleted,
  getApiTeacherStudentsByStudentUsernameProceduresTimedQuizByProcedureIdUncompleted,
  getApiTeacherStudentsClassesExperimentsStatistics,
  getApiTeacherStudentsByStudentUsernameExperimentsProcedures,
  getApiTeacherProcedureSubmissionsClass,
  postApiTeacherClassroomQuiz,
  postApiTeacherClassroomQuizByQuizIdStart,
  postApiTeacherClassroomQuizByQuizIdEnd,
  getApiTeacherClassroomQuizByQuizIdStatistics,
  getApiTeacherClassroomQuizByQuizIdStudentByStudentUsername,
  getApiTeacherClassroomQuizHistory,
  postApiTeacherProcedureSubmissionsClassExperimentsByClassExperimentIdReAutoGrade,
} from '@/core/api/generated'
import type {
  GradeProcedureRequest,
  StudentProcedureSubmissionResponse,
  ClassExperimentStatisticsResponse,
  CreateClassroomQuizRequest,
  ClassroomQuizStatisticsResponse,
  ClassroomQuizHistoryResponse,
  StudentClassroomQuizDetailResponse,
} from '@/core/api/generated'
import type { QueryOptions } from '@/features/shared/types/UseQueryOptions'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'
import { useGroupByAggregate } from '@/hooks/shared'
import { teacherKeys } from '@/hooks/keys'

export type GradeSubmissionRequest = { submissionId: number } & GradeProcedureRequest

export function useGradeSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: GradeSubmissionRequest) =>
      postApiTeacherProcedureSubmissionsBySubmissionIdGrade({
        path: { submissionId: request.submissionId },
        body: { score: request.score, teacherComment: request.teacherComment },
        client,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.classExperiment.all })
      toast.success('批改成功')
    },
  })
}

export function useQueryClassExperiments(options?: Partial<QueryOptions>) {
  return useQuery({
    queryKey: options?.queryKey ?? teacherKeys.classExperiment.list(),
    queryFn: () => postApiTeacherClassQuery({ body: { pageable: false }, client }),
    select: (res) => res.data?.data,
    enabled: options?.enable,
  })
}

export function useQueryClassStudents(classCode: Ref<string>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.students(unref(classCode))),
    queryFn: () => postApiTeacherClassByClassCodeStudents({ path: { classCode: unref(classCode) }, client }),
    select: (res) => res.data?.data,
    enabled: () => unref(options?.enable) && !!unref(classCode),
  })
}

export type StudentSummary = Pick<StudentProcedureSubmissionResponse, 'studentUsername' | 'studentName'> & {
  submissionCount: number
}

export function useStudentList(submissions: Ref<StudentProcedureSubmissionResponse[] | undefined>) {
  return useGroupByAggregate(submissions, {
    keySelector: (item) => item.studentUsername ?? undefined,
    seed: (key, item) => ({ studentUsername: key, studentName: item.studentName || key, submissionCount: 1 }),
    aggregator: (current) => ({ ...current, submissionCount: current.submissionCount + 1 }),
    sortComparator: (a, b) => (a.studentName || '').localeCompare(b.studentName || '', 'zh-CN'),
  })
}

export function useReAutoGrade() {
  return useMutation({
    mutationFn: (classExperimentId: number) =>
      postApiTeacherProcedureSubmissionsClassExperimentsByClassExperimentIdReAutoGrade({ path: { classExperimentId }, client }),
    onSuccess: (res) => {
      const summary = res.data?.data
      if (summary) {
        toast.success(`重新批改完成：扫描 ${summary.scannedCount ?? 0} 份，自动批改 ${summary.reAutoGradedCount ?? 0} 份，跳过教师批改 ${summary.skippedTeacherGradedCount ?? 0} 份`)
      } else {
        toast.success('重新批改完成')
      }
    },
  })
}

export function useQueryStudentDataCollectionProcedureCompleted(
  studentUsername: Ref<string | undefined>, procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>, experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentProcedureCompletedByType('data-collection', unref(studentUsername), unref(procedureId), unref(courseId), unref(experimentId))),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresDataCollectionByProcedureIdCompleted({
        path: { studentUsername: unref(studentUsername)!, procedureId: unref(procedureId)! },
        query: { courseId: unref(courseId)!, experimentId: unref(experimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(studentUsername) && !!unref(procedureId) && !!unref(courseId) && !!unref(experimentId)),
  })
}

export function useQueryStudentTopicProcedureCompleted(
  studentUsername: Ref<string | undefined>, procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>, experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentProcedureCompletedByType('topic', unref(studentUsername), unref(procedureId), unref(courseId), unref(experimentId))),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresTopicByProcedureIdCompleted({
        path: { studentUsername: unref(studentUsername)!, procedureId: unref(procedureId)! },
        query: { courseId: unref(courseId)!, experimentId: unref(experimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(studentUsername) && !!unref(procedureId) && !!unref(courseId) && !!unref(experimentId)),
  })
}

export function useQueryStudentVideoProcedureCompleted(
  studentUsername: Ref<string | undefined>, procedureId: Ref<number | undefined>,
  courseId: Ref<string | undefined>, experimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentProcedureCompletedByType('video', unref(studentUsername), unref(procedureId), unref(courseId), unref(experimentId))),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameProceduresVideoByProcedureIdCompleted({
        path: { studentUsername: unref(studentUsername)!, procedureId: unref(procedureId)! },
        query: { courseId: unref(courseId)!, experimentId: unref(experimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(studentUsername) && !!unref(procedureId) && !!unref(courseId) && !!unref(experimentId)),
  })
}

export function useQuerySubmissionDetail(submissionId: Ref<number>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.submissionDetail(unref(submissionId))),
    queryFn: () => getApiTeacherProcedureSubmissionsBySubmissionId({ path: { submissionId: unref(submissionId) }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => unref(options?.enable) && !!unref(submissionId)),
  })
}

export type ProcedureType = 'video' | 'data-collection' | 'topic' | 'timed-quiz'
export type ProcedureStatus = 'completed' | 'uncompleted'

export function useQueryStudentProcedureDetail(
  studentUsername: Ref<string>, procedureId: Ref<number>,
  courseId: Ref<string>, experimentId: Ref<number>,
  procedureType: ProcedureType, status: ProcedureStatus,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentProcedureDetail(unref(studentUsername), unref(procedureId), procedureType, status)),
    queryFn: () => {
      const apiMap: Record<string, any> = {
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
      if (!apiFn) throw new Error(`Unsupported procedure type: ${procedureType} or status: ${status}`)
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

export type StatisticsData = ClassExperimentStatisticsResponse

export function useQueryStatistics(classExperimentId: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.statistics(unref(classExperimentId))),
    queryFn: () => getApiTeacherStudentsClassesExperimentsStatistics({ query: { classExperimentId: unref(classExperimentId)! }, client }),
    select: (res): ClassExperimentStatisticsResponse | undefined => res.data?.data,
    enabled: computed(() => !!unref(classExperimentId)),
  })
}

export function useQueryStudentProcedureCompletion(
  studentUsername: Ref<string | undefined>, classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentProcedureCompletion(unref(studentUsername), unref(classExperimentId))),
    queryFn: () =>
      getApiTeacherStudentsByStudentUsernameExperimentsProcedures({
        path: { studentUsername: unref(studentUsername)! },
        query: { classExperimentId: unref(classExperimentId)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(studentUsername) && !!unref(classExperimentId)),
  })
}

export function useQueryStudentSubmissions(classExperimentId: Ref<number | undefined> | number | undefined) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classExperiment.studentSubmissions(unref(classExperimentId))),
    queryFn: () => getApiTeacherProcedureSubmissionsClass({ query: { classExperimentId: unref(classExperimentId)! }, client }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(classExperimentId)),
  })
}

export function useCreateClassroomQuiz() {
  return useMutation({
    mutationFn: (request: CreateClassroomQuizRequest) => postApiTeacherClassroomQuiz({ body: request, client }),
    onSuccess: (response) => {
      if (response.data?.data) toast.success('小测创建成功')
    },
    onError: () => { toast.error('小测创建失败') },
  })
}

export function useStartClassroomQuiz() {
  return useMutation({
    mutationFn: (quizId: number) => postApiTeacherClassroomQuizByQuizIdStart({ path: { quizId }, client }),
    onSuccess: () => { toast.success('小测已开始') },
    onError: () => { toast.error('开始小测失败') },
  })
}

export function useEndClassroomQuiz() {
  return useMutation({
    mutationFn: (quizId: number) => postApiTeacherClassroomQuizByQuizIdEnd({ path: { quizId }, client }),
    onSuccess: () => { toast.success('小测已结束') },
    onError: () => { toast.error('结束小测失败') },
  })
}

export function useQueryClassroomQuizStatistics(quizId: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classroomQuiz.statistics(unref(quizId))),
    queryFn: () => getApiTeacherClassroomQuizByQuizIdStatistics({ path: { quizId: unref(quizId)! }, client }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(quizId)),
  })
}

export function useQueryStudentQuizDetail(
  quizId: Ref<number | undefined>, studentUsername: Ref<string | undefined>,
  options?: { enable?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classroomQuiz.studentDetail(unref(quizId), unref(studentUsername))),
    queryFn: () =>
      getApiTeacherClassroomQuizByQuizIdStudentByStudentUsername({
        path: { quizId: unref(quizId)!, studentUsername: unref(studentUsername)! },
        client,
      }),
    select: (res) => res.data?.data,
    enabled: computed(() => !!unref(options?.enable) && !!unref(quizId) && !!unref(studentUsername)),
  })
}

export function useQueryClassroomQuizHistory(classExperimentId: Ref<number | undefined>, options?: { enable?: Ref<boolean> }) {
  return useQuery({
    queryKey: computed(() => teacherKeys.classroomQuiz.history(unref(classExperimentId))),
    queryFn: () => getApiTeacherClassroomQuizHistory({ query: { classExperimentId: unref(classExperimentId)! }, client }),
    select: (res) => res.data?.data || [],
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
  })
}

export type ClassroomQuiz = ClassroomQuizHistoryResponse
export type { CreateClassroomQuizRequest, ClassroomQuizStatisticsResponse, StudentClassroomQuizDetailResponse }
