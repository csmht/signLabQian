<template>
  <div class="space-y-4">
    <!-- 小测信息 -->
    <Card>
      <template #content>
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900">{{ quizTitle }}</h2>
            <Tag value="已结束" severity="success" />
          </div>
          <p class="text-sm text-gray-600">{{ quizDescription || '无描述' }}</p>
          <div class="flex items-center gap-4 text-sm text-gray-500">
            <span class="flex items-center gap-1">
              <i class="pi pi-clock"></i>
              <span>时间：{{ quizTimeLimitText }}</span>
            </span>
            <span v-if="submissionTime" class="flex items-center gap-1">
              <i class="pi pi-calendar"></i>
              <span>提交时间：{{ formatDateTime(submissionTime) }}</span>
            </span>
          </div>
        </div>
      </template>
    </Card>

    <!-- 得分信息 -->
    <div v-if="score" class="rounded-lg bg-green-50 p-4">
      <div class="flex items-center justify-between">
        <div class="text-sm text-green-800">
          <i class="pi pi-check-circle mr-1"></i>
          <span class="font-medium">答题完成</span>
        </div>
        <div class="text-2xl font-bold text-green-900">
          {{ score }} 分
        </div>
      </div>
    </div>
    <div v-else>
      <div class="flex items-center gap-2 rounded-lg bg-yellow-50 p-4">
        <i class="pi pi-exclamation-triangle text-yellow-400"></i>
        <span class="text-sm text-yellow-800">你未参与本次小测</span>
      </div>
    </div>

    <!-- 题目详情 -->
    <div class="space-y-4">
      <div v-for="topic in topics" :key="topic.topicId" class="rounded-lg border border-gray-200 p-4">
        <div class="mb-3 flex items-center gap-2">
          <Tag :value="getTopicTypeName(topic.type)" :severity="getTopicTypeSeverity(topic.type)" />
          <span class="text-sm text-gray-500">第 {{ topic.number }} 题</span>
          <Tag v-if="topic.isCorrect === true" value="正确" severity="success" />
          <Tag v-else-if="topic.isCorrect === false" value="错误" severity="danger" />
        </div>

        <div class="mb-4 text-gray-900" v-html="topic.content"></div>

        <!-- 选项（选择题） -->
        <div v-if="topic.choices && topic.choices.length > 0" class="space-y-2 mb-4">
          <div
            v-for="choice in topic.choices"
            :key="choice.optionKey"
            class="flex items-center gap-3 p-3 rounded-lg border"
            :class="getChoiceStyle(choice, topic.correctAnswer, topic.studentAnswer)"
          >
            <RadioButton
              v-if="topic.type === TOPIC_TYPE.SINGLE_CHOICE || topic.type === TOPIC_TYPE.TRUE_FALSE"
              :model-value="topic.correctAnswer"
              :disabled="true"
            />
            <Checkbox
              v-else-if="topic.type === TOPIC_TYPE.MULTIPLE_CHOICE"
              :model-value="parseMultipleChoice(topic.correctAnswer)"
              :disabled="true"
            />
            <label class="flex-1">
              <span class="font-medium" :class="getCorrectAnswerStyle(choice, topic.correctAnswer)">
                {{ choice.optionKey }}.
              </span>
              <span class="ml-2 text-gray-900" v-html="choice.optionContent"></span>
            </label>
          </div>
        </div>

        <!-- 答案展示（填空题、简答题） -->
        <div v-else-if="topic.type === TOPIC_TYPE.FILL_BLANK || topic.type === TOPIC_TYPE.SHORT_ANSWER" class="mb-4 space-y-2">
          <div class="rounded bg-green-50 p-3 text-sm">
            <div class="font-medium text-green-800">
              <i class="pi pi-check-circle mr-1"></i>
              正确答案：{{ topic.correctAnswer }}
            </div>
          </div>
          <div class="rounded bg-gray-50 p-3 text-sm">
            <div class="font-medium text-gray-700">
              <i class="pi pi-user mr-1"></i>
              你的答案：
              <span :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
                {{ topic.studentAnswer || '未作答' }}
              </span>
            </div>
          </div>
        </div>

        <!-- 对比展示 -->
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div class="rounded bg-green-50 p-3">
            <div class="font-medium text-green-800">
              <i class="pi pi-check-circle mr-1"></i>
              正确答案：{{ topic.correctAnswer }}
            </div>
          </div>
          <div class="rounded bg-gray-50 p-3">
            <div class="font-medium text-gray-700">
              <i class="pi pi-user mr-1"></i>
              你的答案：
              <span :class="topic.isCorrect ? 'text-green-600 font-medium' : 'text-red-600'">
                {{ topic.studentAnswer || '未作答' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import { TOPIC_TYPE } from '@/features/student/experiments/constants/topic'
import { parseMultipleChoiceAnswer } from '@/features/student/experiments/utils/topic'
import { formatClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'
import type { StudentClassroomQuizDetailResponse, TopicChoice } from '@/core/api/generated'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

interface Props {
  quizData: StudentClassroomQuizDetailResponse | undefined
}

const props = defineProps<Props>()

const quizTitle = computed(() => props.quizData?.quizTitle || '课堂小测')
const quizDescription = computed(() => props.quizData?.quizDescription || '')
const quizTimeLimitText = computed(() => formatClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const score = computed(() => props.quizData?.score)
const submissionTime = computed(() => props.quizData?.submissionTime)
const topics = computed<ClassroomQuizTopic[]>(() => props.quizData?.topics ?? [])

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  return dayjs(dateStr).format('YYYY/MM/DD HH:mm')
}

const getTopicTypeName = (type?: number) => {
  switch (type) {
    case TOPIC_TYPE.SINGLE_CHOICE: return '单选题'
    case TOPIC_TYPE.MULTIPLE_CHOICE: return '多选题'
    case TOPIC_TYPE.TRUE_FALSE: return '判断题'
    case TOPIC_TYPE.FILL_BLANK: return '填空题'
    case TOPIC_TYPE.SHORT_ANSWER: return '简答题'
    default: return '未知'
  }
}

const getTopicTypeSeverity = (type?: number) => {
  switch (type) {
    case TOPIC_TYPE.SINGLE_CHOICE: return 'info'
    case TOPIC_TYPE.MULTIPLE_CHOICE: return 'warn'
    case TOPIC_TYPE.TRUE_FALSE: return 'success'
    case TOPIC_TYPE.FILL_BLANK: return 'help'
    case TOPIC_TYPE.SHORT_ANSWER: return 'secondary'
    default: return 'contrast'
  }
}

const getChoiceStyle = (choice: TopicChoice, correctAnswer?: string, studentAnswer?: string) => {
  const optionKey = choice.optionKey || ''
  const isCorrect = correctAnswer?.includes(optionKey)
  const isSelected = studentAnswer?.includes(optionKey)

  if (isCorrect && isSelected) {
    return 'border-green-500 bg-green-50'
  } else if (isCorrect && !isSelected) {
    return 'border-blue-500 bg-blue-50'
  } else if (!isCorrect && isSelected) {
    return 'border-red-500 bg-red-50'
  }
  return 'border-gray-200'
}

const getCorrectAnswerStyle = (choice: TopicChoice, correctAnswer?: string) => {
  if (correctAnswer?.includes(choice.optionKey || '')) {
    return 'text-green-700 font-semibold'
  }
  return 'text-gray-700'
}

const parseMultipleChoice = (answer?: string) => {
  return parseMultipleChoiceAnswer(answer || '')
}
</script>
