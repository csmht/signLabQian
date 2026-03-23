<template>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">总参与人数</div>
      <div class="text-2xl font-bold text-slate-900">{{ data.totalParticipants ?? 0 }}</div>
    </div>
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">已提交人数</div>
      <div class="text-2xl font-bold text-slate-900">{{ data.submittedCount ?? 0 }}</div>
    </div>
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">完成率</div>
      <div class="text-2xl font-bold text-slate-900">{{ formatQuizPercent(data.completionRate) }}</div>
    </div>
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">平均分</div>
      <div class="text-2xl font-bold text-slate-900">{{ formatQuizScore(data.averageScore) }}</div>
    </div>
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">正确率</div>
      <div class="text-2xl font-bold text-slate-900">{{ formatQuizPercent(data.correctRate) }}</div>
    </div>
    <div class="rounded-lg bg-slate-50 p-4">
      <div class="text-sm text-slate-500">状态</div>
      <div class="text-lg font-medium" :class="getQuizStatusColor(data.status)">
        {{ getQuizStatusText(data.status) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ClassroomQuizStatisticsResponse } from '@/core/api/generated'
import {
  formatQuizPercent,
  formatQuizScore,
  getQuizStatusColor,
  getQuizStatusText,
} from '@/features/teacher/class-experiment/utils/classroomQuiz'

defineProps<{
  data: ClassroomQuizStatisticsResponse
}>()
</script>
