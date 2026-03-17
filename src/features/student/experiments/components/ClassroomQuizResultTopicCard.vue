<template>
  <div class="rounded-lg border border-gray-200 bg-white p-4">
    <div class="mb-3 flex items-center gap-2">
      <Tag :value="getTopicTypeName(topic.type)" :severity="getTopicTypeSeverity(topic.type)" />
      <span class="text-sm text-gray-500">第 {{ topic.number }} 题</span>
      <Tag v-if="topic.isCorrect === true" value="正确" severity="success" />
      <Tag v-else-if="topic.isCorrect === false" value="错误" severity="danger" />
    </div>

    <div class="mb-4 leading-relaxed text-gray-900" v-html="topic.content"></div>

    <div v-if="hasChoices" class="mb-4 space-y-2">
      <div
        v-for="choice in displayChoices"
        :key="choice.optionKey"
        class="flex items-center gap-3 rounded-lg border p-3"
        :class="getChoiceStyle(choice.optionKey)"
      >
        <RadioButton
          v-if="isSingleSelect"
          :model-value="correctSingleSelectValue"
          :value="choice.optionKey"
          disabled
        />
        <Checkbox
          v-else-if="isMultipleChoice"
          :model-value="correctAnswerOptions"
          :value="choice.optionKey"
          disabled
        />
        <label class="flex-1">
          <span class="font-medium" :class="getChoiceLabelClass(choice.optionKey)">
            {{ choice.optionKey }}.
          </span>
          <span class="ml-2 text-gray-900" v-html="choice.optionContent"></span>
        </label>
      </div>
    </div>

    <div class="grid gap-4 text-sm md:grid-cols-2">
      <div class="rounded bg-green-50 p-3">
        <div class="font-medium text-green-800">
          <i class="pi pi-check-circle mr-1"></i>
          正确答案：{{ correctAnswerText }}
        </div>
      </div>
      <div class="rounded bg-gray-50 p-3">
        <div class="font-medium text-gray-700">
          <i class="pi pi-user mr-1"></i>
          你的答案：
          <span :class="studentAnswerClass">
            {{ studentAnswerText }}
          </span>
        </div>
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
} from '@/features/student/experiments/utils/topic'
import type { StudentClassroomQuizDetailResponse } from '@/core/api/generated'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

const SINGLE_SELECT_TYPES: number[] = [TOPIC_TYPE.SINGLE_CHOICE, TOPIC_TYPE.TRUE_FALSE]

interface Props {
  topic: ClassroomQuizTopic
}

const props = defineProps<Props>()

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
const correctSingleSelectValue = computed(() => {
  if (props.topic.type === TOPIC_TYPE.TRUE_FALSE) {
    return normalizeTrueFalseAnswer(props.topic.correctAnswer)
  }

  return props.topic.correctAnswer
})

const correctAnswerOptions = computed(() => parseAnswerOptions(props.topic.correctAnswer))
const studentAnswerOptions = computed(() => parseAnswerOptions(props.topic.studentAnswer))
const correctAnswerText = computed(() => formatAnswerText(props.topic.correctAnswer) || '无参考答案')
const studentAnswerText = computed(() => formatAnswerText(props.topic.studentAnswer) || '未作答')
const studentAnswerClass = computed(() => {
  if (!props.topic.studentAnswer?.trim()) {
    return 'text-gray-500'
  }

  if (props.topic.isCorrect === true) {
    return 'font-medium text-green-600'
  }

  if (props.topic.isCorrect === false) {
    return 'text-red-600'
  }

  return 'text-gray-700'
})

function parseAnswerOptions(answer?: string) {
  if (!answer) {
    return []
  }

  if (props.topic.type === TOPIC_TYPE.TRUE_FALSE) {
    const normalizedAnswer = normalizeTrueFalseAnswer(answer)
    return normalizedAnswer ? [normalizedAnswer] : []
  }

  if (isMultipleChoice.value) {
    return parseMultipleChoiceAnswer(answer)
  }

  return [answer]
}

function getChoiceStyle(optionKey?: string) {
  if (!optionKey) {
    return 'border-gray-200'
  }

  const isCorrect = correctAnswerOptions.value.includes(optionKey)
  const isSelected = studentAnswerOptions.value.includes(optionKey)

  if (isCorrect && isSelected) {
    return 'border-green-500 bg-green-50'
  }

  if (isCorrect) {
    return 'border-blue-500 bg-blue-50'
  }

  if (isSelected) {
    return 'border-red-500 bg-red-50'
  }

  return 'border-gray-200'
}

function getChoiceLabelClass(optionKey?: string) {
  if (optionKey && correctAnswerOptions.value.includes(optionKey)) {
    return 'text-green-700'
  }

  return 'text-gray-700'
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
