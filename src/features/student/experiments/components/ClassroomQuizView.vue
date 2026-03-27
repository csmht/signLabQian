<template>
  <div class="space-y-6">
    <Card>
      <template #content>
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900">{{ quizTitle }}</h2>
            <Tag :value="statusMeta.text" :severity="statusMeta.severity" size="large" />
          </div>
          <p class="text-sm text-gray-600">{{ quizDescription || '无描述' }}</p>
          <div class="flex items-center gap-4 text-sm text-gray-500">
            <span class="flex items-center gap-1">
              <i class="pi pi-clock"></i>
              <span>时间：{{ quizTimeLimitText }}</span>
            </span>
            <span
              v-if="hasQuizTimeLimit && remainingTime !== null"
              class="flex items-center gap-1"
              :class="isTimeUrgent ? 'text-red-600' : ''"
            >
              <i class="pi pi-hourglass"></i>
              <span>剩余：{{ remainingTimeText }}</span>
            </span>
          </div>
        </div>
      </template>
    </Card>

    <Message v-if="isTimeUrgent && !isSubmitted" severity="warn" :closable="false">
      <template #icon>
        <i class="pi pi-exclamation-triangle" />
      </template>
      <span class="font-medium">时间紧迫！</span> 请在剩余时间内尽快提交答案
    </Message>

    <Message v-if="isSubmitted" severity="success" :closable="false">
      <template #icon>
        <i class="pi pi-check-circle" />
      </template>
      <span class="font-medium">答案已提交</span>
      <span v-if="score !== undefined" class="ml-2">得分：{{ score }}</span>
    </Message>

    <div class="space-y-4">
      <ClassroomQuizTopicCard
        v-for="(topic, index) in topics"
        :key="topic.topicId ?? topic.number"
        v-model:answer="topic.studentAnswer"
        :topic="topic"
        :review-mode="isAnswerReview"
        :index="index"
      />
    </div>

    <div v-if="!isSubmitted && canSubmit" class="flex justify-end gap-2">
      <Button
        label="确认提交"
        severity="primary"
        size="large"
        :loading="submitting"
        :disabled="submitting"
        @click="handleConfirmSubmit"
      />
    </div>

    <Dialog v-model:visible="confirmDialogVisible" header="确认提交" :modal="true">
      <div class="space-y-3">
        <p>请确认是否提交答案？</p>
        <p class="text-sm text-gray-500">
          共 {{ topics.length }} 道题目，已作答 {{ answeredCount }} 道
        </p>
        <p v-if="unansweredCount > 0" class="text-sm text-orange-600">
          <i class="pi pi-exclamation-triangle mr-1"></i>
          还有 {{ unansweredCount }} 道题目未作答，确定要提交吗？
        </p>
      </div>
      <template #footer>
        <Button label="取消" outlined :disabled="submitting" @click="confirmDialogVisible = false" />
        <Button
          label="确认提交"
          severity="primary"
          :loading="submitting"
          :disabled="answeredCount === 0"
          @click="handleSubmit"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { formatClassroomQuizTimeLimit, hasClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'
import { normalizeAnswerForSubmission } from '@/features/shared/utils/topicAnswer'
import ClassroomQuizTopicCard from '@/features/student/experiments/components/ClassroomQuizTopicCard.vue'
import type { StudentClassroomQuizDetailResponse, TopicAnswerItem } from '@/core/api/generated'
import { toast } from '@/core/utils/toast'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

const QUIZ_STATUS_META = {
  0: { text: '未开始', severity: 'secondary' },
  1: { text: '进行中', severity: 'info' },
  2: { text: '已结束', severity: 'success' },
} as const

const URGENT_THRESHOLD_SECONDS = 5 * 60

interface Props {
  quizData?: StudentClassroomQuizDetailResponse
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  quizData: undefined,
  submitting: false,
})

const emit = defineEmits<{
  submit: [answers: TopicAnswerItem[]]
}>()

const topics = ref<ClassroomQuizTopic[]>([])
const remainingTime = ref<number | null>(null)
const confirmDialogVisible = ref(false)

const quizTitle = computed(() => props.quizData?.quizTitle || '课堂小测')
const quizDescription = computed(() => props.quizData?.quizDescription || '')
const quizTimeLimitText = computed(() => formatClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const hasQuizTimeLimit = computed(() => hasClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const status = computed(() => props.quizData?.status ?? 0)
const isSubmitted = computed(() => props.quizData?.isSubmitted ?? false)
const isAnswerReview = computed(() => status.value === 2 || isSubmitted.value)
const score = computed(() => props.quizData?.score)

const statusMeta = computed(() => QUIZ_STATUS_META[status.value as keyof typeof QUIZ_STATUS_META] ?? {
  text: '未知',
  severity: 'secondary',
})

const answeredCount = computed(() =>
  topics.value.filter(topic => hasTopicAnswer(topic.studentAnswer)).length
)
const unansweredCount = computed(() => Math.max(0, topics.value.length - answeredCount.value))
const canSubmit = computed(() => status.value === 1 && !isSubmitted.value && answeredCount.value > 0)

const countdownDeadline = computed(() => {
  if (!props.quizData?.startTime || status.value !== 1 || !hasQuizTimeLimit.value || isSubmitted.value) {
    return null
  }

  const startTime = new Date(props.quizData.startTime).getTime()
  const timeLimitMinutes = props.quizData.quizTimeLimit ?? 0

  return startTime + timeLimitMinutes * 60 * 1000
})

const isTimeUrgent = computed(() => {
  if (remainingTime.value === null) {
    return false
  }

  return remainingTime.value <= URGENT_THRESHOLD_SECONDS
})

const remainingTimeText = computed(() => formatRemainingTime(remainingTime.value))

let countdownTimer: number | undefined

watch(
  () => props.quizData?.topics,
  (nextTopics) => {
    topics.value = (nextTopics ?? []).map(cloneTopic)
  },
  { immediate: true }
)

watch(
  countdownDeadline,
  (deadline) => {
    clearCountdown()

    if (deadline === null) {
      return
    }

    const tick = () => {
      const remainingSeconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      remainingTime.value = remainingSeconds

      if (remainingSeconds <= 0) {
        clearCountdown(false)
      }
    }

    tick()
    countdownTimer = window.setInterval(tick, 1000)
  },
  { immediate: true }
)

watch(
  isSubmitted,
  (submitted) => {
    if (submitted) {
      confirmDialogVisible.value = false
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearCountdown()
})

function cloneTopic(topic: ClassroomQuizTopic): ClassroomQuizTopic {
  return {
    ...topic,
    choices: topic.choices ? [...topic.choices] : undefined,
  }
}

function hasTopicAnswer(answer?: string) {
  return !!answer?.trim()
}

function clearCountdown(resetRemainingTime = true) {
  if (countdownTimer !== undefined) {
    window.clearInterval(countdownTimer)
    countdownTimer = undefined
  }

  if (resetRemainingTime) {
    remainingTime.value = null
  }
}

function formatRemainingTime(remainingSeconds: number | null) {
  if (remainingSeconds === null || remainingSeconds < 0) {
    return '00:00'
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function handleConfirmSubmit() {
  confirmDialogVisible.value = true
}

function handleSubmit() {
  if (!canSubmit.value) {
    return
  }

  let submitAnswers: TopicAnswerItem[]

  try {
    submitAnswers = topics.value
      .filter(topic => topic.topicId !== undefined && hasTopicAnswer(topic.studentAnswer))
      .map(topic => ({
        topicId: topic.topicId!,
        answer: normalizeAnswerForSubmission(topic.type ?? 0, topic.studentAnswer),
      }))
  } catch (error) {
    toast.warn(error instanceof Error ? error.message : '题目答案格式错误')
    return
  }

  if (submitAnswers.length === 0) {
    return
  }

  emit('submit', submitAnswers)
}
</script>
