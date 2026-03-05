<template>
  <div class="space-y-4">
    <!-- 基本信息 -->
    <Card>
      <template #title>基本信息</template>
      <template #content>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-if="'studentUsername' in data && data.studentUsername">
            <p class="text-sm text-slate-600">学生用户名</p>
            <p class="font-medium">{{ data.studentUsername || '-' }}</p>
          </div>
          <div>
            <p class="text-sm text-slate-600">步骤类型</p>
            <p class="font-medium">观看视频</p>
          </div>
          <div>
            <p class="text-sm text-slate-600">步骤序号</p>
            <p class="font-medium">{{ data.number ?? '-' }}</p>
          </div>
          <div v-if="'submissionTime' in data && data.submissionTime">
            <p class="text-sm text-slate-600">提交时间</p>
            <p class="font-medium">{{ formatDateTime(data.submissionTime) }}</p>
          </div>
          <div v-if="data.score !== undefined">
            <p class="text-sm text-slate-600">得分</p>
            <Tag :value="`${data.score} 分`" severity="success" />
          </div>
        </div>
      </template>
    </Card>

    <!-- 视频详情 -->
    <Card v-if="data.videoDetail">
      <template #title>视频信息</template>
      <template #content>
        <div class="space-y-3">
          <div v-if="data.videoDetail.title">
            <p class="text-sm text-slate-600">视频标题</p>
            <p class="font-medium">{{ data.videoDetail.title }}</p>
          </div>
          <div v-if="data.videoDetail.seconds">
            <p class="text-sm text-slate-600">视频时长</p>
            <p class="font-medium">{{ formatDuration(data.videoDetail.seconds) }}</p>
          </div>
          <div v-if="data.videoDetail.fileSize">
            <p class="text-sm text-slate-600">文件大小</p>
            <p class="font-medium">{{ formatFileSize(data.videoDetail.fileSize) }}</p>
          </div>
        </div>
      </template>
    </Card>

    <!-- 教师评语 -->
    <Card v-if="data.teacherComment">
      <template #title>教师评语</template>
      <template #content>
        <p class="text-sm text-slate-700">{{ data.teacherComment }}</p>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import type { StudentVideoProcedureDetailResponse } from '@/core/api/generated'
import { formatDateTime } from '@/features/shared/utils/formatters'

interface Props {
  data: StudentVideoProcedureDetailResponse
}

defineProps<Props>()

const formatDuration = (seconds?: number): string => {
  if (!seconds) return '-'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}分${remainingSeconds}秒`
}

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
</script>
