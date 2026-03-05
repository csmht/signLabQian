<template>
  <div>
    <div v-if="query.isLoading.value" class="flex justify-center py-8">
      <ProgressSpinner />
    </div>

    <div v-else-if="submissions && submissions.length > 0" class="space-y-3">
      <Card
        v-for="submission in submissions"
        :key="submission.id"
        class="cursor-pointer active:scale-[0.98] transition-transform"
        @click="handleSelect(submission)"
      >
        <template #content>
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-sm text-gray-600">
                  实验 ID: {{ submission.experimentId }}
                </span>
              </div>
              <p class="text-sm text-gray-900">
                学生：{{ submission.studentName }}
              </p>
              <div class="flex items-center gap-3 mt-2">
                <span class="text-xs text-gray-500">
                  {{ formatDateTime(submission.submissionTime) }}
                </span>
                <span class="text-xs text-gray-500">
                  状态：{{ getSubmissionStatusText(submission.submissionStatus) }}
                </span>
              </div>
            </div>
            <i class="pi pi-chevron-right text-gray-400" />
          </div>
        </template>
      </Card>
    </div>

    <div v-else class="text-center py-12">
      <i class="pi pi-folder-open text-4xl text-gray-300 mb-3" />
      <p class="text-sm text-gray-500">暂无实验</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQueryProcedureSubmissions } from '../hooks'
import { formatDateTime } from '@/features/shared/utils/formatters'
import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'

const getSubmissionStatusText = (status?: number) => {
  if (status === undefined) return '-'
  const statusMap: Record<number, string> = {
    0: '未评分',
    1: '人工评分',
    2: '系统评分',
  }
  return statusMap[status] || '-'
}

interface Emits {
  (e: 'select', submissionId: number): void
}

const emit = defineEmits<Emits>()

const { submissions, query } = useQueryProcedureSubmissions()

function handleSelect(submission: StudentProcedureSubmissionResponse) {
  if (!submission.id) return
  emit('select', submission.id)
}
</script>
