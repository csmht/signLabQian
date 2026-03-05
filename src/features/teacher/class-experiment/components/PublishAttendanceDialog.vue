<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    header="发布签到"
    :style="{ width: '20rem' }"
    :closable="false"
  >
    <div class="flex flex-col items-center gap-4">
      <div v-if="qrCodeValue" class="flex flex-col items-center gap-2">
        <QrcodeVue :value="qrCodeValue" :size="200" level="H" />
        <p class="text-sm text-slate-600">请学生扫描二维码进行签到</p>
        <div class="flex items-center gap-2">
          <Button
            icon="pi pi-refresh"
            text
            size="small"
            :disabled="isRefreshing"
            @click="handleRefresh"
          />
          <span class="text-xs text-slate-500">
            {{ isRefreshing ? '刷新中...' : `刷新二维码 (${countdown}s)` }}
          </span>
        </div>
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
import { ref, watch, onUnmounted } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import QrcodeVue from 'qrcode.vue'
import { useMutation } from '@tanstack/vue-query'
import { getApiQrTeacher } from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

interface Props {
  classExperimentId: number
}

const props = defineProps<Props>()

const dialogVisible = defineModel<boolean>()
const qrCodeValue = ref<string>('')
const isRefreshing = ref(false)
const countdown = ref(8)
const refreshInterval = ref(8000)
let refreshTimer: ReturnType<typeof setInterval> | null = null
let countdownTimer: ReturnType<typeof setInterval> | null = null

const publishMutation = useMutation({
  mutationFn: ({ classExperimentId }: { classExperimentId: number }) =>
    getApiQrTeacher({
      query: {
        classExperimentId,
      },
      client,
    }),
  onSuccess: (response) => {
    const key = response.data?.data?.fileKey
    const seconds = response.data?.data?.seconds
    if (key) {
      toast.success('签到二维码已生成')
    }
    // 使用 API 返回的 seconds 字段设置刷新间隔
    if (seconds && seconds > 0) {
      refreshInterval.value = seconds * 1000
      countdown.value = seconds
    }
  },
  onError: () => {
    toast.error('发布签到失败')
  },
})

// 生成二维码 URL
const generateQrCodeUrl = (key: string) => {
  const baseUrl = window.location.origin
  return `${baseUrl+(import.meta.env.VITE_PREFIX_PATH==='/'?'':import.meta.env.VITE_PREFIX_PATH)}/student/attendance/scan?key=${encodeURIComponent(key)}`
}

// 刷新二维码
const handleRefresh = async () => {
  if (isRefreshing.value || !props.classExperimentId) return

  isRefreshing.value = true
  try {
    const response = await publishMutation.mutateAsync({
      classExperimentId: props.classExperimentId,
    })
    const key = response.data?.data?.fileKey
    const seconds = response.data?.data?.seconds
    if (key) {
      qrCodeValue.value = generateQrCodeUrl(key)
      toast.success('二维码已刷新')
    }
    // 使用 API 返回的 seconds 字段设置刷新间隔
    if (seconds && seconds > 0) {
      refreshInterval.value = seconds * 1000
      countdown.value = seconds
    }
  } finally {
    isRefreshing.value = false
  }
}

// 监听对话框打开，自动发布签到并启动自动刷新
watch(dialogVisible, async (newValue) => {
  if (newValue && props.classExperimentId) {
    qrCodeValue.value = ''
    isRefreshing.value = true
    try {
      const response = await publishMutation.mutateAsync({
        classExperimentId: props.classExperimentId,
      })
      const key = response.data?.data?.fileKey
      const seconds = response.data?.data?.seconds
      if (key) {
        qrCodeValue.value = generateQrCodeUrl(key)
      }
      // 使用 API 返回的 seconds 字段设置刷新间隔
      if (seconds && seconds > 0) {
        refreshInterval.value = seconds * 1000
        countdown.value = seconds
      }
    } finally {
      isRefreshing.value = false
    }

    // 清除之前的定时器
    if (refreshTimer) {
      clearInterval(refreshTimer)
    }
    if (countdownTimer) {
      clearInterval(countdownTimer)
    }

    // 根据 API 返回的 seconds 自动刷新二维码
    refreshTimer = setInterval(() => {
      handleRefresh()
    }, refreshInterval.value)

    // 每秒更新倒计时
    countdownTimer = setInterval(() => {
      if (countdown.value > 1) {
        countdown.value--
      } else {
        countdown.value = Math.floor(refreshInterval.value / 1000)
      }
    }, 1000)
  } else {
    // 关闭对话框时清除定时器
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
    if (countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }
})

// 组件卸载时清除定时器
onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})

const handleClose = () => {
  dialogVisible.value = false
}
</script>
