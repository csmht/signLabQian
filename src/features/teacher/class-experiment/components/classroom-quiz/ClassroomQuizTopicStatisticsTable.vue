<template>
  <div v-if="topics.length > 0">
    <h3 class="mb-3 text-lg font-semibold text-slate-900">题目统计</h3>
    <DataTable :value="topics" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]" paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条">
      <Column field="type" header="题型">
        <template #body="slotProps: { data: TopicStatistics }">
          <Tag
            :value="getQuizTopicTypeText(slotProps.data.type)"
            :severity="getTopicTypeSeverity(slotProps.data.type)"
          />
        </template>
      </Column>
      <Column field="content" header="题目内容">
        <template #body="slotProps: { data: TopicStatistics }">
          <div class="space-y-2 py-1">
            <div class="line-clamp-2 text-sm">{{ stripHtml(slotProps.data.content) }}</div>
            <ClassroomQuizTopicChoices
              v-if="isChoiceTopic(slotProps.data.type) && getQuizTopicChoices(slotProps.data).length > 0"
              :choices="getQuizTopicChoices(slotProps.data)"
              compact
            />
          </div>
        </template>
      </Column>
      <Column field="correctAnswer" header="正确答案">
        <template #body="slotProps: { data: TopicStatistics }">
          {{ formatQuizTopicAnswer(slotProps.data.type, slotProps.data.correctAnswer, slotProps.data.choices) }}
        </template>
      </Column>
      <Column field="answerCount" header="答题人数" />
      <Column field="correctCount" header="答对人数" />
      <Column field="incorrectCount" header="答错人数" />
      <Column field="correctRate" header="正确率">
        <template #body="slotProps: { data: TopicStatistics }">
          <span :class="slotProps.data.correctRate && slotProps.data.correctRate >= 0.6 ? 'text-green-600' : 'text-red-600'">
            {{ formatQuizPercent(slotProps.data.correctRate) }}
          </span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import type { TopicStatistics } from '@/core/api/generated'
import { getTopicTypeSeverity } from '@/features/teacher/topic/constants'
import ClassroomQuizTopicChoices from './ClassroomQuizTopicChoices.vue'
import {
  formatQuizPercent,
  formatQuizTopicAnswer,
  getQuizTopicChoices,
  getQuizTopicTypeText,
  isChoiceTopic,
  stripHtml,
} from '@/features/teacher/class-experiment/utils/classroomQuiz'

withDefaults(defineProps<{
  topics?: TopicStatistics[]
}>(), {
  topics: () => [],
})
</script>
