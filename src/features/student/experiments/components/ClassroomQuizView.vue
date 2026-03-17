<template>
  <div class="space-y-6">
    <!-- 小测信息卡片 -->
    <Card>
      <template #content>
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900">{{ quizTitle }}</h2>
            <Tag :value="statusText" :severity="statusSeverity" size="large" />
          </div>
          <p class="text-sm text-gray-600">{{ quizDescription || '无描述' }}</p>
          <div class="flex items-center gap-4 text-sm text-gray-500">
            <span class="flex items-center gap-1">
              <i class="pi pi-clock"></i>
              <span>时间：{{ quizTimeLimitText }}</span>
            </span>
            <span v-if="hasQuizTimeLimit && remainingTime !== null" class="flex items-center gap-1" :class="isTimeUrgent ? 'text-red-600' : ''">
              <i class="pi pi-hourglass"></i>
              <span>剩余：{{ formatRemainingTime }}</span>
            </span>
          </div>
        </div>
      </template>
    </Card>

    <!-- 倒计时警告 -->
    <Message v-if="isTimeUrgent && !isSubmitted" severity="warn" :closable="false">
      <template #icon>
        <i class="pi pi-exclamation-triangle" />
      </template>
      <span class="font-medium">时间紧迫！</span> 请在剩余时间内尽快提交答案
    </Message>

    <!-- 已提交状态 -->
    <Message v-if="isSubmitted" severity="success" :closable="false">
      <template #icon>
        <i class="pi pi-check-circle" />
      </template>
      <span class="font-medium">答案已提交</span>
      <span v-if="score !== undefined" class="ml-2">得分：{{ score }}</span>
    </Message>

    <!-- 题目列表 -->
    <div class="space-y-4">
      <div v-for="topic in topics" :key="topic.topicId" class="rounded-lg border border-gray-200 bg-white p-4">
        <!-- 题目标题 -->
        <div class="mb-3 flex items-center gap-2">
          <Tag :value="getTopicTypeName(topic.type)" :severity="getTopicTypeSeverity(topic.type)" />
          <span class="text-sm text-gray-500">第 {{ topic.number }} 题</span>
          <span v-if="topic.isCorrect !== undefined" class="ml-auto">
            <Tag v-if="topic.isCorrect" value="正确" severity="success" />
            <Tag v-else value="错误" severity="danger" />
          </span>
        </div>

        <!-- 题目内容 -->
        <div class="mb-4 text-gray-900 leading-relaxed" v-html="topic.content"></div>

        <!-- 选项（选择题） -->
        <div v-if="topic.choices && topic.choices.length > 0" class="space-y-2 mb-4">
          <div
            v-for="choice in topic.choices"
            :key="choice.optionKey"
            class="flex items-center gap-3 p-3 rounded-lg border"
            :class="[
              getChoiceStyle(topic, choice),
              isAnswerReview ? 'cursor-default' : 'cursor-pointer hover:bg-gray-50'
            ]"
            @click="!isAnswerReview && selectChoice(topic, choice.optionKey || '')"
          >
            <RadioButton
              v-if="topic.type === TOPIC_TYPE.SINGLE_CHOICE || topic.type === TOPIC_TYPE.TRUE_FALSE"
              :model-value="topic.studentAnswer"
              :value="choice.optionKey"
              :disabled="isAnswerReview"
            />
            <Checkbox
              v-else-if="topic.type === TOPIC_TYPE.MULTIPLE_CHOICE"
              :model-value="parseMultipleChoice(topic.studentAnswer)"
              :value="choice.optionKey"
              :disabled="isAnswerReview"
            />
            <label class="flex-1 cursor-pointer">
              <span class="font-medium text-gray-700">{{ choice.optionKey }}.</span>
              <span class="ml-2 text-gray-900" v-html="choice.optionContent"></span>
            </label>
          </div>
        </div>

        <!-- 答案输入（填空题、简答题） -->
        <div v-else-if="topic.type === TOPIC_TYPE.FILL_BLANK || topic.type === TOPIC_TYPE.SHORT_ANSWER" class="mb-4">
          <InputText
            v-if="topic.type === TOPIC_TYPE.FILL_BLANK"
            v-model="topic.studentAnswer"
            :disabled="isAnswerReview"
            class="w-full"
            placeholder="请填写答案"
          />
          <Textarea
            v-else
            v-model="topic.studentAnswer"
            :disabled="isAnswerReview"
            class="w-full"
            rows="4"
            placeholder="请输入详细回答"
          />
        </div>

        <!-- 正确答案（仅已结束且已提交时显示） -->
        <div v-if="isAnswerReview && topic.correctAnswer" class="mt-3 rounded bg-green-50 p-3 text-sm">
          <div class="font-medium text-green-800">
            <i class="pi pi-check-circle mr-1"></i>
            正确答案：{{ topic.correctAnswer }}
          </div>
          <div v-if="topic.studentAnswer" class="mt-1 text-gray-600">
            <span class="text-gray-500">你的答案：</span>
            <span :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
              {{ topic.studentAnswer }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 提交按钮 -->
    <div v-if="!isSubmitted && canSubmit" class="flex justify-end gap-2">
      <Button
        label="确认提交"
        severity="primary"
        size="large"
        :loading="isSubmitting"
        @click="handleConfirmSubmit"
      />
    </div>

    <!-- 确认提交对话框 -->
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
        <Button label="取消" outlined @click="confirmDialogVisible = false" />
        <Button label="确认提交" severity="primary" @click="handleSubmit" :loading="isSubmitting" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { TOPIC_TYPE } from '@/features/student/experiments/constants/topic'
import { parseMultipleChoiceAnswer } from '@/features/student/experiments/utils/topic'
import { formatClassroomQuizTimeLimit, hasClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'
import type { StudentClassroomQuizDetailResponse, TopicAnswerItem, TopicChoice } from '@/core/api/generated'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

interface Props {
  quizData: StudentClassroomQuizDetailResponse | undefined
  onSubmit: (answers: TopicAnswerItem[]) => Promise<void>
}

const props = defineProps<Props>()

// 小测基本信息
const quizTitle = computed(() => props.quizData?.quizTitle || '课堂小测')
const quizDescription = computed(() => props.quizData?.quizDescription || '')
const quizTimeLimitText = computed(() => formatClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const hasQuizTimeLimit = computed(() => hasClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const status = computed(() => props.quizData?.status ?? 0)
const isSubmitted = computed(() => props.quizData?.isSubmitted ?? false)
const score = computed(() => props.quizData?.score)

// 状态文本
const statusText = computed(() => {
  switch (status.value) {
    case 0: return '未开始'
    case 1: return '进行中'
    case 2: return '已结束'
    default: return '未知'
  }
})

// 状态严重程度
const statusSeverity = computed(() => {
  switch (status.value) {
    case 0: return 'secondary'
    case 1: return 'info'
    case 2: return 'success'
    default: return 'secondary'
  }
})

// 题目列表
const topics = ref<ClassroomQuizTopic[]>([])

watch(() => props.quizData?.topics, (newTopics) => {
  if (newTopics) {
    topics.value = newTopics.map(topic => ({
      ...topic,
      choices: topic.choices ? [...topic.choices] : undefined,
    }))
  } else {
    topics.value = []
  }
}, { immediate: true })

// 是否只读模式（已结束或已提交）
const isAnswerReview = computed(() => status.value === 2 || isSubmitted.value)

// 倒计时逻辑
const remainingTime = ref<number | null>(null)
const countdownTimer = ref<number | null>(null)

// 初始化倒计时
const initCountdown = () => {
  stopCountdown()

  if (!props.quizData?.startTime || status.value !== 1 || !hasQuizTimeLimit.value) return

  const start = new Date(props.quizData.startTime).getTime()
  const endTime = start + (props.quizData.quizTimeLimit || 0) * 60 * 1000

  const updateRemainingTime = () => {
    const now = Date.now()
    const remaining = Math.max(0, endTime - now)
    remainingTime.value = Math.floor(remaining / 1000)

    if (remaining <= 0) {
      stopCountdown()
    }
  }

  updateRemainingTime()
  countdownTimer.value = window.setInterval(updateRemainingTime, 1000)
}

const stopCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }

  remainingTime.value = null
}

// 格式化剩余时间
const formatRemainingTime = computed(() => {
  if (!remainingTime.value) return '00:00'

  const minutes = Math.floor(remainingTime.value / 60)
  const seconds = remainingTime.value % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

// 时间是否紧迫（剩余 5 分钟内）
const isTimeUrgent = computed(() => {
  if (!remainingTime.value) return false
  return remainingTime.value <= 5 * 60
})

watch(() => props.quizData, (newQuizData) => {
  if (newQuizData && newQuizData.status === 1) {
    initCountdown()
  } else {
    stopCountdown()
  }
}, { immediate: true })

// 清理定时器
watch(() => isSubmitted.value, (newVal) => {
  if (newVal) {
    stopCountdown()
  }
})

// 答案相关
const isSubmitting = ref(false)
const confirmDialogVisible = ref(false)

// 已答题数量
const answeredCount = computed(() => {
  return topics.value.filter(t => t.studentAnswer && t.studentAnswer.trim() !== '').length
})

const unansweredCount = computed(() => topics.value.length - answeredCount.value)

// 是否可以提交
const canSubmit = computed(() => {
  return status.value === 1 && !isSubmitted.value && answeredCount.value > 0
})

// 获取题型名称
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

// 获取题型严重程度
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

// 获取选项样式
const getChoiceStyle = (topic: ClassroomQuizTopic, choice: TopicChoice) => {
  if (!topic.studentAnswer) return 'border-gray-200'

  if (topic.type === TOPIC_TYPE.SINGLE_CHOICE || topic.type === TOPIC_TYPE.TRUE_FALSE) {
    if (topic.studentAnswer === choice.optionKey) {
      return 'border-blue-500 bg-blue-50'
    }
  } else if (topic.type === TOPIC_TYPE.MULTIPLE_CHOICE) {
    const selected = parseMultipleChoice(topic.studentAnswer)
    if (selected.includes(choice.optionKey || '')) {
      return 'border-blue-500 bg-blue-50'
    }
  }

  return 'border-gray-200'
}

// 解析多选题答案
const parseMultipleChoice = (answer?: string) => {
  return parseMultipleChoiceAnswer(answer || '')
}

// 选择选项
const selectChoice = (topic: ClassroomQuizTopic, choiceLabel: string) => {
  if (isAnswerReview.value) return

  if (topic.type === TOPIC_TYPE.SINGLE_CHOICE || topic.type === TOPIC_TYPE.TRUE_FALSE) {
    topic.studentAnswer = choiceLabel
  } else if (topic.type === TOPIC_TYPE.MULTIPLE_CHOICE) {
    const current = parseMultipleChoice(topic.studentAnswer)
    const index = current.indexOf(choiceLabel)
    if (index === -1) {
      topic.studentAnswer = [...current, choiceLabel].sort().join('-')
    } else {
      topic.studentAnswer = current.filter((l) => l !== choiceLabel).sort().join('-')
    }
  }
}

// 确认提交
const handleConfirmSubmit = () => {
  confirmDialogVisible.value = true
}

// 提交答案
const handleSubmit = async () => {
  if (!props.quizData?.quizId) return

  isSubmitting.value = true

  try {
    const answers = topics.value
      .filter(topic => topic.studentAnswer?.trim())
      .map((topic) => ({
        topicId: topic.topicId,
        answer: topic.studentAnswer,
      }))

    await props.onSubmit(answers)
    confirmDialogVisible.value = false
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>
