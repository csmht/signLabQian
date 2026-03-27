<template>
  <div class="rounded-lg border border-gray-200 bg-white p-4">
    <div class="mb-3 flex items-center gap-2">
      <Tag :value="getTopicTypeName(topic.type)" :severity="getTopicTypeSeverity(topic.type)" />
      <span class="text-sm text-gray-500">第 {{ props.index + 1 }} 题</span>
      <template v-if="props.reviewMode">
        <span v-if="topic.isCorrect !== undefined" class="ml-auto">
          <Tag v-if="topic.isCorrect" value="正确" severity="success" />
          <Tag v-else value="错误" severity="danger" />
        </span>
      </template>
    </div>

    <div class="mb-4 leading-relaxed text-gray-900" v-html="topic.content"></div>

    <div v-if="hasChoices" class="mb-4 space-y-2">
      <div
        v-for="choice in displayChoices"
        :key="choice.optionKey"
        class="flex items-center gap-3 rounded-lg border p-3"
        :class="[getChoiceStyle(choice.optionKey), reviewMode ? 'cursor-default' : 'cursor-pointer hover:bg-gray-50']"
        @click="handleChoiceClick(choice.optionKey)"
      >
        <RadioButton
          v-if="isSingleSelect"
          :model-value="singleSelectAnswer"
          :value="choice.optionKey"
          :disabled="reviewMode"
          @click.stop="handleChoiceClick(choice.optionKey)"
        />
        <Checkbox
          v-else-if="isMultipleChoice"
          :model-value="multipleChoiceAnswer"
          :value="choice.optionKey"
          :disabled="reviewMode"
          @click.stop="handleChoiceClick(choice.optionKey)"
        />
        <label class="flex-1 cursor-pointer">
          <span class="font-medium text-gray-700">{{ choice.optionKey }}.</span>
          <span class="ml-2 text-gray-900" v-html="choice.optionContent"></span>
        </label>
      </div>
    </div>

    <div v-else-if="isTextAnswer" class="mb-4">
      <InputText
        v-if="topic.type === TOPIC_TYPE.FILL_BLANK"
        v-model="answerModel"
        :disabled="reviewMode"
        class="w-full"
        placeholder="请填写答案"
      />
      <Textarea
        v-else
        v-model="answerModel"
        :disabled="reviewMode"
        class="w-full"
        rows="4"
        placeholder="请输入详细回答"
      />
    </div>

    <div v-if="showReviewAnswer" class="mt-3 rounded bg-green-50 p-3 text-sm">
      <div class="font-medium text-green-800">
        <i class="pi pi-check-circle mr-1"></i>
        正确答案：{{ reviewCorrectAnswerText }}
      </div>
      <div class="mt-1 text-gray-600">
        <span class="text-gray-500">你的答案：</span>
        <span :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
          {{ reviewStudentAnswerText || '未作答' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  TOPIC_TYPE,
  TRUE_FALSE_OPTIONS,
  getTopicTypeName,
  getTopicTypeSeverity,
} from '@/features/student/experiments/constants/topic'
import {
  getTrueFalseDisplayText,
  normalizeTrueFalseAnswer,
  parseMultipleChoiceAnswer,
  sortMultipleChoiceAnswer,
} from '@/features/student/experiments/utils/topic'
import type { StudentClassroomQuizDetailResponse } from '@/core/api/generated'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

const SINGLE_SELECT_TYPES: number[] = [TOPIC_TYPE.SINGLE_CHOICE, TOPIC_TYPE.TRUE_FALSE]

interface Props {
  topic: ClassroomQuizTopic
  answer?: string
  reviewMode?: boolean
  index: number
}

const props = withDefaults(defineProps<Props>(), {
  answer: '',
  reviewMode: false,
})

const emit = defineEmits<{
  'update:answer': [value: string]
}>()

const displayChoices = computed(() => {
  if (props.topic.type === TOPIC_TYPE.TRUE_FALSE) {
    return TRUE_FALSE_OPTIONS.map(option => ({
      optionKey: option.value,
      optionContent: option.label,
    }))
  }

  return props.topic.choices ?? []
})
const hasChoices = computed(() => displayChoices.value.length > 0)
const isSingleSelect = computed(() => SINGLE_SELECT_TYPES.includes(props.topic.type ?? 0))
const isMultipleChoice = computed(() => props.topic.type === TOPIC_TYPE.MULTIPLE_CHOICE)
const isTextAnswer = computed(() =>
  props.topic.type === TOPIC_TYPE.FILL_BLANK || props.topic.type === TOPIC_TYPE.SHORT_ANSWER
)
const singleSelectAnswer = computed(() => {
  if (props.topic.type === TOPIC_TYPE.TRUE_FALSE) {
    return normalizeTrueFalseAnswer(props.answer)
  }

  return props.answer
})
const multipleChoiceAnswer = computed(() => parseMultipleChoiceAnswer(props.answer))
const showReviewAnswer = computed(() => props.reviewMode && !!props.topic.correctAnswer)
const reviewCorrectAnswerText = computed(() => formatAnswerText(props.topic.correctAnswer))
const reviewStudentAnswerText = computed(() => formatAnswerText(props.answer))

const answerModel = computed({
  get: () => props.answer,
  set: (value: string) => {
    if (!props.reviewMode) {
      emit('update:answer', value ?? '')
    }
  },
})

function getChoiceStyle(optionKey?: string) {
  if (!props.answer?.trim()) {
    return 'border-gray-200'
  }

  if (isSingleSelect.value && singleSelectAnswer.value === optionKey) {
    return 'border-blue-500 bg-blue-50'
  }

  if (isMultipleChoice.value && optionKey && multipleChoiceAnswer.value.includes(optionKey)) {
    return 'border-blue-500 bg-blue-50'
  }

  return 'border-gray-200'
}

function handleChoiceClick(optionKey?: string) {
  if (!optionKey || props.reviewMode) {
    return
  }

  if (isSingleSelect.value) {
    emit('update:answer', optionKey)
    return
  }

  if (!isMultipleChoice.value) {
    return
  }

  const currentAnswer = multipleChoiceAnswer.value
  const hasSelected = currentAnswer.includes(optionKey)
  const nextAnswer = hasSelected
    ? currentAnswer.filter(item => item !== optionKey)
    : [...currentAnswer, optionKey]

  emit('update:answer', sortMultipleChoiceAnswer(nextAnswer))
}

function formatAnswerText(answer?: string) {
  if (!answer?.trim()) {
    return ''
  }

  if (props.topic.type === TOPIC_TYPE.TRUE_FALSE) {
    return getTrueFalseDisplayText(answer)
  }

  return answer.trim()
}
</script>
