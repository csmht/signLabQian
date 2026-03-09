<template>
  <div class="p-1 space-y-4">
    <Card>
      <template #content>
        <div class="mb-4">
          <h1 class="text-xl font-bold text-slate-900">创建题目</h1>
        </div>

        <!-- 上传和下载模板 -->
        <div class="flex gap-2 mb-4">
          <Button
            label="下载模板"
            severity="secondary"
            outlined
            :loading="downloadMutation.isPending.value"
            @click="handleDownloadTemplate"
          />
          <input
            ref="fileInputRef"
            type="file"
            accept=".xlsx,.xls"
            class="hidden"
            @change="handleFileChange"
          />
          <Button
            label="批量上传"
            severity="primary"
            :loading="uploadMutation.isPending.value"
            @click="handleUploadClick"
          />
        </div>

        <TopicForm @success="handleSuccess" />
      </template>
    </Card>

    <!-- 题目列表 -->
    <TopicTable
      @update:current="current = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import TopicForm from '@/features/teacher/topic/components/TopicForm.vue'
import { useQueryTopicPage } from '@/features/teacher/topic/hooks'
import { useDownloadTemplate, useUploadTopics } from '@/features/teacher/topic/hooks'
import { TopicTable } from "@/features/teacher/topic"

const { current, query } = useQueryTopicPage({
  current: 1,
  size: 5,
})

// 下载模板
const downloadMutation = useDownloadTemplate()
const handleDownloadTemplate = () => {
  downloadMutation.mutate()
}

// 上传题目
const uploadMutation = useUploadTopics()
const fileInputRef = ref<HTMLInputElement | null>(null)

const handleUploadClick = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  uploadMutation.mutate(file, {
    onSuccess: () => {
      query.refetch()
      // 清空文件输入
      if (fileInputRef.value) {
        fileInputRef.value.value = ''
      }
    },
  })
}

const handleSuccess = () => {
  query.refetch()
}
</script>
