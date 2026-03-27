<template>
  <div class="space-y-4">
    <!-- 已完成状态提示 -->
    <Card>
      <template #content>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <i class="pi pi-check text-green-600 text-xl" />
          </div>
          <div class="flex-1">
            <h3 class="text-base font-medium text-gray-900">已完成答题</h3>
            <p class="text-sm text-gray-500">
              提交时间：{{ formattedSubmissionTime }}
            </p>
          </div>
          <div v-if="score !== undefined">
            <Tag :value="`得分：${score}`" severity="success" />
          </div>
        </div>
      </template>
    </Card>

    <!-- 已提交答案列表 -->
    <div v-if="sortedTopics.length > 0" class="space-y-4">
      <TopicQuestion v-for="(topic, index) in sortedTopics" :key="topic.id ?? index" :topic="topic" :index="index"
        :model-value="topic.correctAnswer ?? ''" :readonly="true" :review-student-answer="topic.studentAnswer ?? ''"
        :review-is-correct="topic.isCorrect" />
    </div>
    <div v-else class="text-center py-6 text-gray-500">
      暂无提交记录
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type {
  StudentProcedureDetailResponse,
  StudentProcedureDetailWithAnswerResponse,
  TopicItem1,
} from '@/core/api/generated'
import TopicQuestion from './TopicQuestion.vue'

type MergedStepInfo = StudentProcedureDetailResponse & {
  topicDetail?: StudentProcedureDetailWithAnswerResponse['topicDetail']
  isAfterEndTime?: boolean
}

interface Props {
  stepInfo: MergedStepInfo
  topics: TopicItem1[]
}

const props = defineProps<Props>()

// 格式化提交时间
const formattedSubmissionTime = computed(() => {
  const time = props.stepInfo.submissionTime
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
})

// 得分
const score = computed(() => props.stepInfo.score)

const sortedTopics = computed(() =>
  [...props.topics].sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
)
</script>
