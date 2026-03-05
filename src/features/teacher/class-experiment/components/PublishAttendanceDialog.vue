<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    header="发布签到"
    :style="{ width: '20rem' }"
    :closable="false"
  >
    <div class="flex flex-col items-center gap-4">
      <div v-if="qrCodeUrl" class="flex flex-col items-center gap-2">
        <img :src="qrCodeUrl" alt="签到二维码" class="w-48 h-48" />
        <p class="text-sm text-slate-600">请学生扫描二维码进行签到</p>
      </div>
      <div v-else class="flex items-center gap-2 text-slate-500">
        <i class="pi pi-spinner pi-spin"></i>
        <span>正在生成二维码...</span>
      </div>
    </div>
    <template #footer>
      <Button
        label="关闭"
        text
        severity="secondary"
        @click="handleClose"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import { useMutation } from '@tanstack/vue-query'
import { getApiQrTeacherByClassExperiment } from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

interface Props {
  classCode: string
  experimentId: number
}

const props = defineProps<Props>()

const dialogVisible = defineModel<boolean>()
const qrCodeUrl = ref<string>('')

const publishMutation = useMutation({
  mutationFn: ({ classCode, experimentId }: { classCode: string; experimentId: number }) =>
    getApiQrTeacherByClassExperiment({
      query: {
        classCode,
        experimentId,
      },
      client,
    }),
  onSuccess: (response) => {
    const key = response.data?.data?.fileKey
    if (key) {
      toast.success('签到二维码已生成')
    }
  },
  onError: () => {
    toast.error('发布签到失败')
  },
})

// 监听对话框打开，自动发布签到
watch(dialogVisible, async (newValue) => {
  if (newValue && props.classCode && props.experimentId) {
    qrCodeUrl.value = ''
    const response = await publishMutation.mutateAsync({
      classCode: props.classCode,
      experimentId: props.experimentId,
    })
    const key = response.data?.data?.fileKey
    if (key) {
      // 生成学生端扫码跳转的 URL
      const baseUrl = window.location.origin
      qrCodeUrl.value = `${baseUrl}/student/attendance/scan?key=${encodeURIComponent(key)}`
    }
  }
})

const handleClose = () => {
  dialogVisible.value = false
}
</script>
