<template>
  <div v-if="answers.length > 0">
    <h3 class="mb-3 text-lg font-semibold text-slate-900">学生答题列表</h3>
    <DataTable :value="answers" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]">
      <Column field="studentUsername" header="学号" style="width: 120px" />
      <Column field="classCode" header="班级" style="width: 100px" />
      <Column field="score" header="得分" style="width: 80px">
        <template #body="slotProps: { data: StudentAnswerInfo }">
          <span class="font-medium">{{ formatQuizScore(slotProps.data.score) }}</span>
        </template>
      </Column>
      <Column field="isCorrect" header="全对" style="width: 80px">
        <template #body="slotProps: { data: StudentAnswerInfo }">
          <i v-if="slotProps.data.isCorrect" class="pi pi-check text-green-600"></i>
          <i v-else class="pi pi-times text-slate-400"></i>
        </template>
      </Column>
      <Column field="submissionTime" header="提交时间" style="width: 180px">
        <template #body="slotProps: { data: StudentAnswerInfo }">
          {{ slotProps.data.submissionTime ? dayjs(slotProps.data.submissionTime).format('YYYY/MM/DD HH:mm') : '-' }}
        </template>
      </Column>
      <Column header="操作" style="width: 120px">
        <template #body="slotProps: { data: StudentAnswerInfo }">
          <Button
            label="查看详情"
            link
            size="small"
            @click="emit('view-detail', slotProps.data.studentUsername)"
          />
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import type { StudentAnswerInfo } from '@/core/api/generated'
import { formatQuizScore } from '../utils/classroomQuiz'

withDefaults(defineProps<{
  answers?: StudentAnswerInfo[]
}>(), {
  answers: () => [],
})

const emit = defineEmits<{
  (event: 'view-detail', studentUsername?: string): void
}>()
</script>
