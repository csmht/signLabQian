<template>
  <div class="p-4 border border-gray-200 rounded-lg bg-white">
    <!-- 题目标题 -->
    <div class="flex items-start gap-3 mb-4">
      <Tag :value="topicTypeName" :severity="topicTypeSeverity" />
      <span class="text-sm text-gray-500">第 {{ index + 1 }} 题</span>
      <Tag
        v-if="readonly && reviewIsCorrect === true"
        value="正确"
        severity="success"
      />
      <Tag
        v-else-if="readonly && reviewIsCorrect === false"
        value="错误"
        severity="danger"
      />
    </div>

    <!-- 题目内容 -->
    <div class="mb-4 text-gray-900 leading-relaxed">
      {{ topicContent }}
    </div>

    <!-- 单选题 -->
    <div v-if="topicType === TOPIC_TYPE.SINGLE_CHOICE" class="space-y-2">
      <div
        v-for="choice in parsedChoices"
        :key="choice.label"
        class="flex items-center gap-3 p-3 rounded-lg border transition-all"
        :class="getChoiceCardClass(singleChoiceValue === choice.label)"
        @click="updateValue(choice.label)"
      >
        <RadioButton
          v-model="singleChoiceValue"
          :value="choice.label"
          :input-id="`choice-${topicId}-${choice.label}`"
          :disabled="readonly"
        />
        <label
          :for="`choice-${topicId}-${choice.label}`"
          :class="['flex-1', readonly ? 'cursor-default' : 'cursor-pointer']"
        >
          <span class="font-medium text-gray-700">{{ choice.label }}.</span>
          <span class="ml-2 text-gray-900">{{ choice.content }}</span>
        </label>
      </div>
    </div>

    <!-- 多选题 -->
    <div v-else-if="topicType === TOPIC_TYPE.MULTIPLE_CHOICE" class="space-y-2">
      <div
        v-for="choice in parsedChoices"
        :key="choice.label"
        class="flex items-center gap-3 p-3 rounded-lg border transition-all"
        :class="getChoiceCardClass(selectedMultipleChoices.includes(choice.label))"
        @click="toggleMultipleChoice(choice.label)"
      >
        <Checkbox
          v-model="selectedMultipleChoices"
          :value="choice.label"
          :input-id="`choice-${topicId}-${choice.label}`"
          :disabled="readonly"
          @click.stop
        />
        <label
          :for="`choice-${topicId}-${choice.label}`"
          :class="['flex-1', readonly ? 'cursor-default' : 'cursor-pointer']"
          @click.stop
        >
          <span class="font-medium text-gray-700">{{ choice.label }}.</span>
          <span class="ml-2 text-gray-900">{{ choice.content }}</span>
        </label>
      </div>
    </div>

    <!-- 判断题 -->
    <div v-else-if="topicType === TOPIC_TYPE.TRUE_FALSE" class="flex gap-4">
      <div
        v-for="option in TRUE_FALSE_OPTIONS"
        :key="option.value"
        class="flex-1 flex items-center gap-3 p-3 rounded-lg border transition-all"
        :class="getChoiceCardClass(singleChoiceValue === option.value)"
        @click="updateValue(option.value)"
      >
        <RadioButton
          v-model="singleChoiceValue"
          :value="option.value"
          :input-id="`true-false-${topicId}-${option.value}`"
          :disabled="readonly"
        />
        <label
          :for="`true-false-${topicId}-${option.value}`"
          :class="['flex-1 text-center font-medium', readonly ? 'cursor-default' : 'cursor-pointer']"
        >
          {{ option.label }}
        </label>
      </div>
    </div>

    <!-- 填空题 -->
    <div v-else-if="topicType === TOPIC_TYPE.FILL_BLANK">
      <InputText
        v-model="modelValue"
        class="w-full"
        placeholder="请填写答案"
        :disabled="readonly"
      />
    </div>

    <!-- 简答题 -->
    <div v-else-if="topicType === TOPIC_TYPE.SHORT_ANSWER">
      <Textarea
        v-model="modelValue"
        class="w-full"
        :rows="4"
        placeholder="请输入详细回答"
        :disabled="readonly"
      />
    </div>

    <!-- 未知题型 -->
    <div v-else class="text-gray-500 text-sm">
      未知题型
    </div>

    <div
      v-if="readonly"
      class="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-slate-500">我的作答：</span>
        <span :class="reviewStudentAnswerClass">
          {{ reviewStudentAnswerDisplay }}
        </span>
      </div>
    </div>

    <!-- 答案提示 -->
    <div v-if="formatHint && !readonly" class="mt-3 text-xs text-gray-500">
      <i class="pi pi-info-circle mr-1" />
      {{ formatHint }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { TOPIC_TYPE, getTopicTypeName, getTopicTypeSeverity } from '@/constants/topic'
import { TRUE_FALSE_OPTIONS, ANSWER_FORMAT_HINT } from '@/constants/student/experiment'
import {
  getTopicAnswerDisplayText as getAnswerDisplayText,
  normalizeTrueFalseAnswer,
  parseTopicChoices,
  parseMultipleChoiceAnswer,
  sortMultipleChoiceAnswer,
} from '@/utils/topic'
import type { TopicItem } from '@/core/api/generated'

interface Props {
  topic: TopicItem
  index:number
  readonly?: boolean
  reviewStudentAnswer?: string
  reviewIsCorrect?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  readonly: false,
  reviewStudentAnswer: '',
  reviewIsCorrect: undefined,
})

const modelValue = defineModel<string>()

// 题目信息
const topicId = computed(() => props.topic.id)
const topicType = computed(() => props.topic.type ?? 0)
const topicContent = computed(() => props.topic.content ?? '')
const topicChoices = computed(() => props.topic.choices)

// 题目类型名称和颜色
const topicTypeName = computed(() => getTopicTypeName(topicType.value))
const topicTypeSeverity = computed(() => getTopicTypeSeverity(topicType.value) ?? 'contrast')

// 答案格式提示
const formatHint = computed(() => ANSWER_FORMAT_HINT[topicType.value as keyof typeof ANSWER_FORMAT_HINT])

// 解析选项
const parsedChoices = computed(() => parseTopicChoices(topicChoices.value))

// 单选/判断题当前选中的值
const singleChoiceValue = computed({
  get: () => {
    if (topicType.value === TOPIC_TYPE.TRUE_FALSE) {
      return normalizeTrueFalseAnswer(modelValue.value)
    }

    return modelValue.value ?? ''
  },
  set: (value: string) => {
    modelValue.value = value
  },
})

// 多选题选中的选项
const selectedMultipleChoices = computed({
  get: () => parseMultipleChoiceAnswer(modelValue.value ?? ''),
  set: (values: string[]) => {
    modelValue.value = sortMultipleChoiceAnswer(values)
  },
})

const reviewStudentAnswerDisplay = computed(() => {
  if (!props.reviewStudentAnswer?.trim()) {
    return '未作答'
  }

  return getAnswerDisplayText(topicType.value, props.reviewStudentAnswer, topicChoices.value)
})

const reviewStudentAnswerClass = computed(() => {
  if (!props.reviewStudentAnswer?.trim()) {
    return 'text-slate-400'
  }

  if (props.reviewIsCorrect === true) {
    return 'font-medium text-green-600'
  }

  if (props.reviewIsCorrect === false) {
    return 'font-medium text-red-600'
  }

  return 'text-slate-700'
})

// 更新单选值
function updateValue(value: string) {
  if (props.readonly) {
    return
  }

  modelValue.value = value
}

// 切换多选选项
function toggleMultipleChoice(label: string) {
  if (props.readonly) {
    return
  }

  const current = selectedMultipleChoices.value
  const index = current.indexOf(label)

  if (index === -1) {
    selectedMultipleChoices.value = [...current, label]
  } else {
    selectedMultipleChoices.value = current.filter(l => l !== label)
  }
}

function getChoiceCardClass(selected: boolean) {
  if (selected) {
    return props.readonly
      ? 'cursor-default border-green-500 bg-green-50'
      : 'cursor-pointer border-blue-500 bg-blue-50'
  }

  return props.readonly
    ? 'cursor-default border-gray-200 bg-white'
    : 'cursor-pointer border-gray-200 hover:border-gray-300 hover:bg-gray-50'
}

// 初始化多选答案格式
watch(modelValue, (newVal) => {
  if (props.readonly) {
    return
  }

  if (topicType.value === TOPIC_TYPE.MULTIPLE_CHOICE && newVal) {
    // 确保多选答案格式正确
    const sorted = sortMultipleChoiceAnswer(parseMultipleChoiceAnswer(newVal))
    if (sorted !== newVal) {
      modelValue.value = sorted
    }
  }
}, { immediate: true })
</script>
