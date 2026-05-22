import { ref, computed, onMounted, onUnmounted, watch, type Ref, type MaybeRef, type CSSProperties, unref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  getApiStudentProcedureSubmissions,
  getApiStudentProcedureSubmissionsUncompleted,
  getApiStudentProcedureSubmissionsCompleted,
  postApiStudentProcedureSubmissionsTopicComplete,
  putApiStudentProcedureSubmissionsTopicUpdate,
  getApiStudentClassroomQuizByQuizId,
  getApiStudentClassroomQuizCurrent,
  postApiStudentClassroomQuizSubmit,
  getApiStudentClassroomQuizHistory,
  getApiStudentExperimentsByExperimentId,
  postApiStudentProcedureSubmissionsVideoByProcedureIdViewed,
  postApiStudentProcedureSubmissionsDataCollectionComplete,
  putApiStudentProcedureSubmissionsDataCollectionUpdate,
} from '@/core/api/generated'
import type {
  StudentProcedureSubmissionResponse,
  TopicAnswerItem,
  StudentClassroomQuizDetailResponse,
  SubmitClassroomQuizAnswerRequest,
  StudentExperimentDetailResponse,
  StudentProcedureDetailResponse,
  StudentProcedureDetailWithAnswerResponse,
  StudentProcedureDetailWithoutAnswerResponse,
  TopicItem,
  PostApiStudentProcedureSubmissionsDataCollectionCompleteData,
  PutApiStudentProcedureSubmissionsDataCollectionUpdateData,
  ClassWithExperimentsResponse,
} from '@/core/api/generated'
import client from '@/core/api/config'
import { studentKeys } from '@/hooks/keys'
import { toast } from '@/utils/toast'
import { VIDEO_CONFIG } from '@/constants/student/experiment'
import { ProcedureTimeCalculator } from '@/utils/procedure'
import type { ProcedureTimeConfig } from '@/utils/procedure'
import type { DataCollectionSubmitParams } from '@/utils/experiment'

// --- useQueryProcedureSubmissions ---

export interface UseQueryProcedureSubmissionsParams {
  courseId?: string | Ref<string | undefined>
  experimentId?: number | Ref<number | undefined>
}

export function useQueryProcedureSubmissions(params?: UseQueryProcedureSubmissionsParams) {
  const query = useQuery({
    queryKey: computed(() => studentKeys.procedureSubmissions.list(unref(params?.courseId), unref(params?.experimentId))),
    queryFn: () =>
      getApiStudentProcedureSubmissions({
        client,
      }),
    select: (response) => {
      const allSubmissions: StudentProcedureSubmissionResponse[] = response.data?.data ?? []

      if (params?.courseId || params?.experimentId) {
        const courseId = unref(params?.courseId)
        const experimentId = unref(params?.experimentId)

        return allSubmissions.filter((submission) => {
          if (courseId && submission.studentUsername !== courseId) return false
          if (experimentId && submission.experimentId !== experimentId) return false
          return true
        })
      }

      return allSubmissions
    },
  })

  return {
    submissions: query.data,
    query,
  }
}

export function useQueryUncompletedProcedures(params?: {
  courseId: string
  experimentId: number
  procedureId: number
}) {
  if (!params) {
    return {
      data: ref(undefined),
      isLoading: ref(false),
      isError: ref(false),
      error: ref(null),
      isFetching: ref(false),
      refetch: () => {},
    }
  }

  return useQuery({
    queryKey: computed(() => studentKeys.procedureSubmissions.uncompleted(params.courseId, params.experimentId, params.procedureId)),
    queryFn: () =>
      getApiStudentProcedureSubmissionsUncompleted({
        query: {
          courseId: params.courseId,
          experimentId: params.experimentId,
          procedureId: params.procedureId,
        },
        client,
      }),
    select: (response) => response.data?.data,
  })
}

// --- useTopicHooks ---

export interface SubmitTopicAnswersParams {
  procedureId: number
  classCode: string
  answers: Record<string, string>
}

function toTopicAnswerItems(answers: Record<string, string>): TopicAnswerItem[] {
  return Object.entries(answers).map(([topicId, answer]) => ({
    topicId: Number(topicId),
    answer,
  }))
}

export function useSubmitTopicAnswers() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: SubmitTopicAnswersParams) => {
      return postApiStudentProcedureSubmissionsTopicComplete({
        body: {
          procedureId: params.procedureId,
          classCode: params.classCode,
          answers: toTopicAnswerItems(params.answers),
        },
        client,
      })
    },
    onSuccess: () => {
      toast.success('答案提交成功')
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  })
}

export function useUpdateTopicAnswers() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: SubmitTopicAnswersParams) => {
      return putApiStudentProcedureSubmissionsTopicUpdate({
        body: {
          procedureId: params.procedureId,
          classCode: params.classCode,
          answers: toTopicAnswerItems(params.answers),
        },
        client,
      })
    },
    onSuccess: () => {
      toast.success('答案更新成功')
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  })
}

// --- useClassroomQuiz ---

export function useQueryCurrentQuiz(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => studentKeys.quiz.current(unref(classExperimentId))),
    queryFn: async () => {
      const response = await getApiStudentClassroomQuizCurrent({
        query: {
          classExperimentId: unref(classExperimentId)!,
        },
        client,
      })
      return response
    },
    enabled: computed(() => !!unref(options?.enable) && !!unref(classExperimentId)),
    retry: false,
    select: (res) => res.data?.data,
  })
}

export function useQueryQuizDetail(
  quizId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => studentKeys.quiz.detail(unref(quizId))),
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

export function useSubmitQuiz() {
  const queryClient = useQueryClient()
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
      queryClient.invalidateQueries({ queryKey: studentKeys.quiz.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
    },
  })
}

export function useQueryQuizHistory(
  classExperimentId: Ref<number | undefined>,
  options?: { enable?: Ref<boolean> }
) {
  return useQuery({
    queryKey: computed(() => studentKeys.quiz.history(unref(classExperimentId))),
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

export type { StudentClassroomQuizDetailResponse, SubmitClassroomQuizAnswerRequest }

// --- useQueryStudentExperimentDetail ---

export function useQueryStudentExperimentDetail(
  experimentId: MaybeRef<number|undefined>,
  classCode: MaybeRef<string|undefined>
) {
  const query = useQuery({
    queryKey: computed(() => studentKeys.experiments.detail(unref(experimentId), unref(classCode))),
    queryFn: () =>
      getApiStudentExperimentsByExperimentId({
        path: { experimentId: unref(experimentId)! },
        query: { classCode: unref(classCode)! },
        client,
      }),
    select: (response) => response.data?.data,
    enabled: computed(() => !!unref(experimentId) && !!unref(classCode)),
  })

  return {
    experimentDetail: query.data as Ref<StudentExperimentDetailResponse | undefined>,
    query,
  }
}

// --- usePersistedVideoProgress ---

const VIDEO_PROGRESS_STORAGE_KEY = 'student-video-max-watched'

export function usePersistedVideoProgress(videoId: Ref<number | undefined>) {
  const storageKey = computed(() => {
    if (!videoId.value) return ''
    return `${VIDEO_PROGRESS_STORAGE_KEY}:${videoId.value}`
  })

  function read() {
    if (typeof window === 'undefined' || !storageKey.value) return 0
    const rawValue = window.localStorage.getItem(storageKey.value)
    const parsedValue = Number(rawValue)
    return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 0
  }

  function write(value: number) {
    if (typeof window === 'undefined' || !storageKey.value) return
    if (!Number.isFinite(value) || value < 0) return
    window.localStorage.setItem(storageKey.value, String(value))
  }

  return {
    read,
    write,
  }
}

// --- useVideoPlaybackGuard ---

export function useVideoPlaybackGuard(
  isCompleted: Ref<boolean>,
  videoId: Ref<number | undefined>
) {
  const persistedProgress = usePersistedVideoProgress(videoId)
  const videoRef = ref<HTMLVideoElement | null>(null)
  const progress = ref(isCompleted.value ? 100 : 0)
  const maxWatchedTime = ref(0)
  const lastAllowedTime = ref(0)
  const isCorrectingSeek = ref(false)
  const shouldResumeAfterBlockedSeek = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const isPlaying = ref(false)

  function handleGestureStart(event: Event) {
    event.preventDefault()
  }

  function enforceNormalPlaybackRate() {
    if (!videoRef.value) return
    if (videoRef.value.playbackRate !== 1) {
      videoRef.value.playbackRate = 1
    }
    if (videoRef.value.defaultPlaybackRate !== 1) {
      videoRef.value.defaultPlaybackRate = 1
    }
  }

  function syncProgress(duration: number) {
    progress.value = duration > 0 ? Math.round((maxWatchedTime.value / duration) * 100) : 0
  }

  function syncPlaybackState() {
    if (!videoRef.value) return
    currentTime.value = videoRef.value.currentTime
    duration.value = Number.isFinite(videoRef.value.duration) ? videoRef.value.duration : 0
  }

  function resetPlaybackState() {
    progress.value = isCompleted.value ? 100 : 0
    maxWatchedTime.value = isCompleted.value ? 0 : persistedProgress.read()
    lastAllowedTime.value = 0
    isCorrectingSeek.value = false
    shouldResumeAfterBlockedSeek.value = false
    currentTime.value = 0
    duration.value = 0
    isPlaying.value = false
    enforceNormalPlaybackRate()
  }

  function handleVideoLoaded() {
    if (!videoRef.value) return
    resetPlaybackState()
    syncPlaybackState()
    lastAllowedTime.value = videoRef.value.currentTime
    if (isCompleted.value && Number.isFinite(videoRef.value.duration) && videoRef.value.duration > 0) {
      maxWatchedTime.value = videoRef.value.duration
      persistedProgress.write(videoRef.value.duration)
    } else if (videoRef.value.duration > 0) {
      maxWatchedTime.value = Math.min(maxWatchedTime.value, videoRef.value.duration)
    }
    syncProgress(videoRef.value.duration)
  }

  function handleTimeUpdate() {
    if (!videoRef.value) return
    const video = videoRef.value
    const current = video.currentTime
    enforceNormalPlaybackRate()
    syncPlaybackState()
    if (!video.seeking && current > maxWatchedTime.value) {
      maxWatchedTime.value = current
      persistedProgress.write(current)
    }
    if (!video.seeking) {
      lastAllowedTime.value = current
    }
    syncProgress(video.duration)
  }

  function handleSeeking() {
    if (!videoRef.value) return
    const video = videoRef.value
    const maxAllowedTime = maxWatchedTime.value + VIDEO_CONFIG.SEEK_TOLERANCE
    if (isCompleted.value) {
      lastAllowedTime.value = video.currentTime
      return
    }
    if (isCorrectingSeek.value) return
    if (video.currentTime <= maxAllowedTime) {
      lastAllowedTime.value = video.currentTime
      return
    }
    shouldResumeAfterBlockedSeek.value = !video.paused && !video.ended
    if (shouldResumeAfterBlockedSeek.value) {
      video.pause()
    }
    enforceNormalPlaybackRate()
    isCorrectingSeek.value = true
    video.currentTime = maxWatchedTime.value
  }

  function handleSeeked() {
    if (!videoRef.value || !isCorrectingSeek.value) return
    const video = videoRef.value
    syncPlaybackState()
    isCorrectingSeek.value = false
    if (shouldResumeAfterBlockedSeek.value) {
      shouldResumeAfterBlockedSeek.value = false
      void video.play().catch(() => {})
      return
    }
    shouldResumeAfterBlockedSeek.value = false
  }

  function handleKeyDown(event: KeyboardEvent) {
    event.preventDefault()
    event.stopPropagation()
    return false
  }

  function handleRateChange() {
    enforceNormalPlaybackRate()
  }

  function handlePlay() {
    isPlaying.value = true
  }

  function handlePause() {
    isPlaying.value = false
    syncPlaybackState()
  }

  async function togglePlayback() {
    if (!videoRef.value) return
    if (videoRef.value.paused) {
      await videoRef.value.play()
      return
    }
    videoRef.value.pause()
  }

  function seekTo(requestedTime: number) {
    if (!videoRef.value || !Number.isFinite(requestedTime)) return
    const video = videoRef.value
    const maxSeekTime = isCompleted.value
      ? duration.value
      : Math.min(maxWatchedTime.value, duration.value || maxWatchedTime.value)
    const clampedTime = Math.max(0, Math.min(requestedTime, maxSeekTime))
    isCorrectingSeek.value = true
    video.currentTime = clampedTime
    currentTime.value = clampedTime
    lastAllowedTime.value = clampedTime
  }

  function markPlaybackComplete() {
    progress.value = 100
    if (videoRef.value?.duration) {
      maxWatchedTime.value = Math.max(maxWatchedTime.value, videoRef.value.duration)
      persistedProgress.write(maxWatchedTime.value)
      syncPlaybackState()
    }
  }

  const allowedSeekTime = computed(() => {
    if (isCompleted.value) return duration.value
    return Math.min(maxWatchedTime.value, duration.value || maxWatchedTime.value)
  })

  onMounted(() => {
    document.addEventListener('gesturestart', handleGestureStart)
  })

  onUnmounted(() => {
    document.removeEventListener('gesturestart', handleGestureStart)
  })

  return {
    videoRef,
    progress,
    currentTime,
    duration,
    isPlaying,
    allowedSeekTime,
    resetPlaybackState,
    handleVideoLoaded,
    handleTimeUpdate,
    handleSeeking,
    handleSeeked,
    handleKeyDown,
    handleRateChange,
    handlePlay,
    handlePause,
    togglePlayback,
    seekTo,
    markPlaybackComplete,
  }
}

// --- usePseudoFullscreen ---

export function usePseudoFullscreen() {
  const isPseudoFullscreen = ref(false)
  const previousBodyOverflow = ref<string | null>(null)
  const viewportWidth = ref(0)
  const viewportHeight = ref(0)
  const isPortraitViewport = computed(() => viewportHeight.value > viewportWidth.value)
  const overlayClasses = computed(() => 'fixed inset-0 z-[1000] bg-black')
  const surfaceClasses = computed(() => {
    if (isPortraitViewport.value) {
      return 'absolute left-1/2 top-1/2 flex h-[100vw] w-[100vh] -translate-x-1/2 -translate-y-1/2 rotate-90 transform flex-col bg-black'
    }
    return 'flex h-full w-full flex-col bg-black'
  })
  const surfaceStyle = computed<CSSProperties | undefined>(() => {
    if (!isPortraitViewport.value) return undefined
    return { transformOrigin: 'center center' }
  })

  function syncViewportSize() {
    if (typeof window === 'undefined') return
    viewportWidth.value = window.innerWidth
    viewportHeight.value = window.innerHeight
  }

  function togglePseudoFullscreen() {
    isPseudoFullscreen.value = !isPseudoFullscreen.value
  }

  function exitPseudoFullscreen() {
    isPseudoFullscreen.value = false
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isPseudoFullscreen.value) return
    exitPseudoFullscreen()
  }

  watch(isPseudoFullscreen, (value) => {
    if (typeof document === 'undefined') return
    if (value) {
      previousBodyOverflow.value = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return
    }
    document.body.style.overflow = previousBodyOverflow.value ?? ''
  })

  onMounted(() => {
    syncViewportSize()
    window.addEventListener('keydown', handleWindowKeydown)
    window.addEventListener('resize', syncViewportSize)
    window.addEventListener('orientationchange', syncViewportSize)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleWindowKeydown)
    window.removeEventListener('resize', syncViewportSize)
    window.removeEventListener('orientationchange', syncViewportSize)
    if (typeof document !== 'undefined') {
      document.body.style.overflow = previousBodyOverflow.value ?? ''
    }
  })

  return {
    isPseudoFullscreen,
    overlayClasses,
    surfaceClasses,
    surfaceStyle,
    togglePseudoFullscreen,
    exitPseudoFullscreen,
  }
}

// --- useProcedureBasicDetail ---

export function useProcedureBasicDetail(
  stepId: MaybeRef<number>,
  experimentDetail: MaybeRef<StudentExperimentDetailResponse | undefined>
) {
  const basicProcedureDetail = computed(() => {
    const procedures = unref(experimentDetail)?.procedures
    if (!procedures) return undefined
    return procedures.find(
      (step: StudentProcedureDetailResponse) => step.id === unref(stepId)
    )
  })

  const isCompleted = computed(() => basicProcedureDetail.value?.isCompleted ?? false)
  const isAccessible = computed(() => basicProcedureDetail.value?.isAccessible ?? true)
  const hasBasicDetail = computed(() => basicProcedureDetail.value !== undefined)

  return {
    basicProcedureDetail,
    isCompleted,
    isAccessible,
    hasBasicDetail,
  }
}

// --- useQueryCompletedProcedureDetail ---

export interface UseQueryCompletedProcedureDetailOptions {
  courseId: MaybeRef<string | undefined>
  experimentId: MaybeRef<number | undefined>
  procedureId: MaybeRef<number | undefined>
  enabled?: MaybeRef<boolean | undefined>
}

export function useQueryCompletedProcedureDetail(
  options: UseQueryCompletedProcedureDetailOptions
) {
  return useQuery({
    queryKey: computed(() => studentKeys.procedureSubmissions.completedDetail(unref(options.courseId), unref(options.experimentId), unref(options.procedureId))),
    queryFn: () =>
      getApiStudentProcedureSubmissionsCompleted({
        query: {
          courseId: unref(options.courseId)!,
          experimentId: unref(options.experimentId)!,
          procedureId: unref(options.procedureId)!,
        },
        client,
      }),
    select: (response) => response.data?.data,
    enabled: computed(
      () =>
        !!unref(options.courseId) &&
        !!unref(options.experimentId) &&
        !!unref(options.procedureId) &&
        (unref(options.enabled) ?? true)
    ),
  })
}

// --- useQueryUncompletedProcedureDetail ---

export interface UseQueryUncompletedProcedureDetailOptions {
  courseId: MaybeRef<string | undefined>
  experimentId: MaybeRef<number | undefined>
  procedureId: MaybeRef<number | undefined>
  enabled?: MaybeRef<boolean | undefined>
}

export function useQueryUncompletedProcedureDetail(
  options: UseQueryUncompletedProcedureDetailOptions
) {
  return useQuery({
    queryKey: computed(() => studentKeys.procedureSubmissions.uncompletedDetail(unref(options.courseId), unref(options.experimentId), unref(options.procedureId))),
    queryFn: () =>
      getApiStudentProcedureSubmissionsUncompleted({
        query: {
          courseId: unref(options.courseId)!,
          experimentId: unref(options.experimentId)!,
          procedureId: unref(options.procedureId)!,
        },
        client,
      }),
    select: (response) => response.data?.data,
    enabled: computed(
      () =>
        !!unref(options.courseId) &&
        !!unref(options.experimentId) &&
        !!unref(options.procedureId) &&
        (unref(options.enabled) ?? true)
    ),
  })
}

// --- useProcedureActions ---

type ClassCode = NonNullable<ClassWithExperimentsResponse["classCode"]>

export function useMarkVideoViewed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      procedureId: number;
      classCode: NonNullable<ClassCode>;
    }) =>
      postApiStudentProcedureSubmissionsVideoByProcedureIdViewed({
        path: { procedureId: params.procedureId },
        query: { classCode: params.classCode },
        client,
      }),
    onSuccess: () => {
      toast.success("视频观看记录已更新");
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  });
}

export function useCompleteTopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) =>
      postApiStudentProcedureSubmissionsTopicComplete({
        body: data,
        client,
      }),
    onSuccess: () => {
      toast.success("题目已完成");
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  });
}

export function useCompleteDataCollection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      body: any;
      procedureId: number;
      classCode: string;
      fillBlankAnswers?: string;
      tableCellAnswers?: string;
    }) =>
      postApiStudentProcedureSubmissionsDataCollectionComplete({
        body: params.body,
        query: {
          procedureId: params.procedureId,
          classCode: params.classCode,
          fillBlankAnswers: params.fillBlankAnswers,
          tableCellAnswers: params.tableCellAnswers,
        },
        client,
      }),
    onSuccess: () => {
      toast.success("数据采集已完成");
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  });
}

// --- useProcedureTimeValidation ---

export interface ProcedureTimeValidationStatus {
  isAvailable: boolean
  isNotStarted: boolean
  isEnded: boolean
  remainingMinutes: number
  minutesUntilStart: number
  startTime: Date
  endTime: Date
  statusText: string
}

export function useProcedureTimeValidation(
  baseTime: Date | string,
  timeConfig: ProcedureTimeConfig
) {
  const baseDate = computed(() => {
    return typeof baseTime === 'string' ? new Date(baseTime) : baseTime
  })

  const timeWindow = computed(() => {
    return ProcedureTimeCalculator.calculateTimeWindow(
      baseDate.value,
      timeConfig,
      new Date()
    )
  })

  const isNotStarted = computed(() => {
    return !ProcedureTimeCalculator.isStarted(
      baseDate.value,
      timeConfig.offsetMinutes,
      new Date()
    )
  })

  const isEnded = computed(() => {
    return ProcedureTimeCalculator.isEnded(baseDate.value, timeConfig, new Date())
  })

  const minutesUntilStart = computed(() => {
    return ProcedureTimeCalculator.getMinutesUntilStart(
      baseDate.value,
      timeConfig.offsetMinutes,
      new Date()
    )
  })

  const statusText = computed(() => {
    if (timeWindow.value.isAvailable) {
      return `进行中，剩余 ${timeWindow.value.remainingMinutes} 分钟`
    }
    if (isNotStarted.value) {
      return `未开始，${minutesUntilStart.value} 分钟后开始`
    }
    return '已结束'
  })

  const validationStatus = computed<ProcedureTimeValidationStatus>(() => ({
    isAvailable: timeWindow.value.isAvailable,
    isNotStarted: isNotStarted.value,
    isEnded: isEnded.value,
    remainingMinutes: timeWindow.value.remainingMinutes,
    minutesUntilStart: minutesUntilStart.value,
    startTime: timeWindow.value.startTime,
    endTime: timeWindow.value.endTime,
    statusText: statusText.value,
  }))

  return {
    validationStatus,
    timeWindow,
    isNotStarted,
    isEnded,
    minutesUntilStart,
    statusText,
  }
}

// --- useDataCollectionHooks ---

export function useSubmitDataCollection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: {
      procedureId: number
      classCode: string
      data: DataCollectionSubmitParams
    }) => {
      const body: PostApiStudentProcedureSubmissionsDataCollectionCompleteData['body'] = {}
      if (params.data.attachments) body.attachments = params.data.attachments

      return postApiStudentProcedureSubmissionsDataCollectionComplete({
        body: Object.keys(body).length > 0 ? body : undefined,
        query: {
          procedureId: params.procedureId,
          classCode: params.classCode,
          fillBlankAnswers: params.data.fillBlankAnswers
            ? JSON.stringify(params.data.fillBlankAnswers)
            : undefined,
          tableCellAnswers: params.data.tableCellAnswers
            ? JSON.stringify(params.data.tableCellAnswers)
            : undefined,
        },
        client,
      })
    },
    onSuccess: () => {
      toast.success('数据采集已完成')
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  })
}

export function useUpdateDataCollection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: {
      procedureId: number
      classCode: string
      data: DataCollectionSubmitParams
    }) => {
      const body: PutApiStudentProcedureSubmissionsDataCollectionUpdateData['body'] = {}
      if (params.data.attachments) body.attachments = params.data.attachments

      return putApiStudentProcedureSubmissionsDataCollectionUpdate({
        body: Object.keys(body).length > 0 ? body : undefined,
        query: {
          procedureId: params.procedureId,
          classCode: params.classCode,
          fillBlankAnswers: params.data.fillBlankAnswers
            ? JSON.stringify(params.data.fillBlankAnswers)
            : undefined,
          tableCellAnswers: params.data.tableCellAnswers
            ? JSON.stringify(params.data.tableCellAnswers)
            : undefined,
        },
        client,
      })
    },
    onSuccess: () => {
      toast.success('数据采集已更新')
      queryClient.invalidateQueries({ queryKey: studentKeys.experiments.all })
      queryClient.invalidateQueries({ queryKey: studentKeys.procedureSubmissions.all })
    },
  })
}

export function useQueryStudentProcedureSubmissions(experimentId?: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => studentKeys.procedureSubmissions.list(undefined, unref(experimentId))),
    queryFn: () => getApiStudentProcedureSubmissions({
      client,
    }),
    select: (res) => res.data?.data ?? [],
    enabled: experimentId ? computed(() => !!experimentId.value) : undefined,
  })
}

// --- useQueryProcedureDetail ---

type MergedProcedureDetail = StudentProcedureDetailResponse & {
  topicDetail?: StudentProcedureDetailWithAnswerResponse['topicDetail'] | StudentProcedureDetailWithoutAnswerResponse['topicDetail']
  dataCollectionDetail?: StudentProcedureDetailWithAnswerResponse['dataCollectionDetail'] | StudentProcedureDetailWithoutAnswerResponse['dataCollectionDetail']
  videoDetail?: StudentProcedureDetailWithAnswerResponse['videoDetail'] | StudentProcedureDetailWithoutAnswerResponse['videoDetail']
  timedQuizDetail?: StudentProcedureDetailWithAnswerResponse['timedQuizDetail'] | StudentProcedureDetailWithoutAnswerResponse['timedQuizDetail']
  isModifiable?: boolean
  notModifiableReason?: string
  teacherComment?: string
  isAfterEndTime?: boolean
}

type TopicDetailWithTopics = {
  topics: Array<TopicItem>
}

function hasTopicsArray(detail: MergedProcedureDetail['topicDetail']): detail is TopicDetailWithTopics {
  return !!detail && 'topics' in detail && Array.isArray(detail.topics)
}

function normalizeProcedureTopic(topic: TopicItem): TopicItem {
  const id =
    'topicId' in topic && typeof topic.topicId === 'number'
      ? topic.topicId
      : 'id' in topic && typeof topic.id === 'number'
        ? topic.id
        : undefined

  return {
    id,
    number: topic.number,
    type: topic.type,
    content: topic.content,
    choices: Array.isArray(topic.choices) ? topic.choices : undefined,
    studentAnswer: 'studentAnswer' in topic ? topic.studentAnswer : undefined,
    correctAnswer: 'correctAnswer' in topic ? topic.correctAnswer : undefined,
    isCorrect: 'isCorrect' in topic ? topic.isCorrect : undefined,
    score: 'score' in topic ? topic.score : undefined,
  }
}

export interface UseQueryProcedureDetailOptions {
  completedDetail?: MaybeRef<StudentProcedureDetailWithAnswerResponse | undefined>
  uncompletedDetail?: MaybeRef<StudentProcedureDetailWithoutAnswerResponse | undefined>
  isCompleted?: MaybeRef<boolean | undefined>
  isLoadingDetail?: MaybeRef<boolean | undefined>
}

export function useQueryProcedureDetail(
  basicProcedureDetail: MaybeRef<StudentProcedureDetailResponse | undefined>,
  options?: UseQueryProcedureDetailOptions
) {
  const isCompleted = computed(
    () => unref(options?.isCompleted) ?? unref(basicProcedureDetail)?.isCompleted ?? false
  )

  const procedureDetail = computed<MergedProcedureDetail | undefined>(() => {
    const basic = unref(basicProcedureDetail)
    if (!basic) return undefined

    if (!isCompleted.value) {
      const uncompletedDetail = unref(options?.uncompletedDetail)
      if (!uncompletedDetail) {
        return basic
      }

      return {
        ...basic,
        topicDetail: uncompletedDetail.topicDetail,
        dataCollectionDetail: uncompletedDetail.dataCollectionDetail,
        videoDetail: uncompletedDetail.videoDetail,
        timedQuizDetail: uncompletedDetail.timedQuizDetail,
      }
    }

    const completedDetail = unref(options?.completedDetail)
    if (!completedDetail) {
      return basic
    }

    return {
      ...basic,
      topicDetail: completedDetail.topicDetail,
      dataCollectionDetail: completedDetail.dataCollectionDetail,
      videoDetail: completedDetail.videoDetail,
      timedQuizDetail: completedDetail.timedQuizDetail,
      isModifiable: completedDetail.isModifiable,
      notModifiableReason: completedDetail.notModifiableReason,
      teacherComment: completedDetail.teacherComment,
      isAfterEndTime: completedDetail.isAfterEndTime,
    }
  })

  const topics = computed<TopicItem[]>(() => {
    const detail = procedureDetail.value
    if (!detail) return []

    if (hasTopicsArray(detail.topicDetail)) {
      return detail.topicDetail.topics.map(normalizeProcedureTopic)
    }

    if (detail.topicDetail) {
      return [normalizeProcedureTopic(detail.topicDetail)]
    }

    if (detail.timedQuizDetail?.topics) {
      return detail.timedQuizDetail.topics.map(normalizeProcedureTopic)
    }

    return []
  })

  return {
    procedureDetail,
    topics,
    isLoadingDetail: computed(() => Boolean(unref(options?.isLoadingDetail))),
  }
}
