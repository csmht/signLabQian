<template>
  <div class="space-y-4">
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

    <div v-if="hasSubmitted" class="rounded-lg bg-green-50 p-4">
      <div class="flex items-center justify-between">
        <div class="text-sm text-green-800">
          <i class="pi pi-check-circle mr-1"></i>
          <span class="font-medium">答题完成</span>
        </div>
        <div class="text-2xl font-bold text-green-900">
          {{ scoreDisplay }} 分
        </div>
      </div>
    </div>
    <div v-else class="flex items-center gap-2 rounded-lg bg-yellow-50 p-4">
      <i class="pi pi-exclamation-triangle text-yellow-400"></i>
      <span class="text-sm text-yellow-800">你未参与本次小测</span>
    </div>

    <div class="space-y-4">
      <ClassroomQuizResultTopicCard
        v-for="topic in topics"
        :key="topic.topicId ?? topic.number"
        :topic="topic"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import ClassroomQuizResultTopicCard from '@/features/student/experiments/components/ClassroomQuizResultTopicCard.vue'
import { formatClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'
import type { StudentClassroomQuizDetailResponse } from '@/core/api/generated'

type ClassroomQuizTopic = NonNullable<StudentClassroomQuizDetailResponse['topics']>[number]

interface Props {
  quizData?: StudentClassroomQuizDetailResponse
}

const props = withDefaults(defineProps<Props>(), {
  quizData: undefined,
})

const quizTitle = computed(() => props.quizData?.quizTitle || '课堂小测')
const quizDescription = computed(() => props.quizData?.quizDescription || '')
const quizTimeLimitText = computed(() => formatClassroomQuizTimeLimit(props.quizData?.quizTimeLimit))
const submissionTime = computed(() => props.quizData?.submissionTime)
const hasSubmitted = computed(() => props.quizData?.isSubmitted ?? false)
const scoreDisplay = computed(() => props.quizData?.score ?? 0)
const topics = computed<ClassroomQuizTopic[]>(() => props.quizData?.topics ?? [])

function formatDateTime(dateStr?: string) {
  if (!dateStr) {
    return '-'
  }

  return dayjs(dateStr).format('YYYY/MM/DD HH:mm')
}
</script>
