<template>
  <div v-if="answers.length > 0">
    <h3 class="mb-3 text-lg font-semibold text-slate-900">学生答题列表</h3>
    <DataTable :value="answers" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]" paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条">
      <Column field="studentUsername" header="学号" style="width: 120px" />
      <Column field="score" header="得分" style="width: 80px">
        <template #body="slotProps: { data: StudentAnswerInfo }">
          <span class="font-medium">{{ formatQuizScore(slotProps.data.score) }}</span>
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
import { formatQuizScore } from '@/features/teacher/class-experiment/utils/classroomQuiz'

withDefaults(defineProps<{
  answers?: StudentAnswerInfo[]
}>(), {
  answers: () => [],
})

const emit = defineEmits<{
  (event: 'view-detail', studentUsername?: string): void
}>()
</script>
