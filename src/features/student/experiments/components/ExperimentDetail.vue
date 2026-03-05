<template>
  <div>
    <div class="space-y-6">
      <!-- 基本信息 -->
      <Card>
        <template #title>实验信息</template>
        <template #content>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-gray-500">实验 ID</label>
              <p class="font-medium">{{ submission?.experimentId || '-' }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">步骤 ID</label>
              <p class="font-medium">{{ submission?.procedureId || '-' }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">学生姓名</label>
              <p class="font-medium">{{ submission?.studentName || '-' }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">提交时间</label>
              <p class="font-medium">{{ formatDateTime(submission?.submissionTime) }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">提交状态</label>
              <p class="font-medium">{{ getSubmissionStatusText(submission?.submissionStatus) }}</p>
            </div>
            <div v-if="submission?.score !== undefined">
              <label class="text-sm text-gray-500">分数</label>
              <p class="font-medium">{{ submission.score }}</p>
            </div>
            <div v-if="submission?.teacherComment">
              <label class="text-sm text-gray-500">教师评语</label>
              <p class="font-medium">{{ submission.teacherComment }}</p>
            </div>
          </div>
        </template>
      </Card>

      <!-- 操作 -->
      <Card>
        <template #title>操作</template>
        <template #content>
          <div class="text-sm text-gray-500">
            操作功能开发中...
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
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

interface Props {
  submissionId: number
}

const props = defineProps<Props>()

const { submissions } = useQueryProcedureSubmissions()

const submission = computed(
  () =>
    submissions.value?.find(
      (s: StudentProcedureSubmissionResponse) => s.id === props.submissionId
    )
)
</script>
