import { type MaybeRef, computed, unref } from 'vue'
import type {
  StudentProcedureDetailResponse,
  StudentProcedureDetailWithAnswerResponse,
  StudentProcedureDetailWithoutAnswerResponse,
  TopicDetail5,
  TopicItem1,
  TopicItem2,
  TopicItem3,
} from '@/core/api/generated'

/**
 * 合并基本信息和详细信息
 */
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
  topics: Array<TopicItem1 | TopicItem2 | TopicItem3>
}

function hasTopicsArray(detail: MergedProcedureDetail['topicDetail']): detail is TopicDetailWithTopics {
  return !!detail && 'topics' in detail && Array.isArray(detail.topics)
}

function normalizeProcedureTopic(topic: TopicItem1 | TopicItem2 | TopicItem3 | TopicDetail5): TopicItem1 {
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

/**
 * 合并步骤基础信息与步骤详情，不在此处发起查询
 */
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

  // 提取 topics 用于题目步骤
  const topics = computed<TopicItem1[]>(() => {
    const detail = procedureDetail.value
    if (!detail) return []

    // 优先使用 topicDetail（题库答题类型3）
    if (hasTopicsArray(detail.topicDetail)) {
      return detail.topicDetail.topics.map(normalizeProcedureTopic)
    }

    if (detail.topicDetail) {
      return [normalizeProcedureTopic(detail.topicDetail)]
    }

    // 限时答题类型5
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
