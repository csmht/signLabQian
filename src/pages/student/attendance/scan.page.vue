<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
    <Card class="w-full max-w-md">
      <template #header>
        <div class="flex justify-center pt-6">
          <i v-if="loading" class="pi pi-spinner pi-spin text-4xl text-blue-500"></i>
          <i v-else-if="success" class="pi pi-check-circle text-4xl text-green-500"></i>
          <i v-else class="pi pi-times-circle text-4xl text-red-500"></i>
        </div>
      </template>
      <template #title>
        <div class="text-center">
          <h1 class="text-xl font-bold">
            {{ loading ? '签到中...' : success ? '签到成功' : '签到失败' }}
          </h1>
        </div>
      </template>
      <template #content>
        <div class="text-center space-y-4">
          <p v-if="loading" class="text-slate-600">
            正在为您提交签到信息...
          </p>
          <p v-else-if="success" class="text-slate-600">
            {{ message || '您已成功签到' }}
          </p>
          <p v-else class="text-slate-600">
            {{ message || '签到失败，请重试' }}
          </p>

          <div v-if="!loading" class="pt-4">
            <Button
              label="返回"
              icon="pi pi-home"
              @click="handleGoHome"
              class="w-full"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Card from 'primevue/card'
import Button from 'primevue/button'
import { getApiQrStudentScanByKey } from '@/core/api/generated'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

const router = useRouter()
const route = useRoute()

const loading = ref(true)
const success = ref(false)
const message = ref('')

onMounted(async () => {
  const key = route.query.key as string

  if (!key) {
    loading.value = false
    success.value = false
    message.value = '缺少签到参数，请重新扫码'
    toast.error('签到失败：缺少签到参数')
    return
  }

  try {
    const response = await getApiQrStudentScanByKey({
      path: { key },
      client,
    })

    const data = response.data?.data
    if (data?.success) {
      success.value = true
      message.value = data.message || '签到成功'
      toast.success('签到成功')
    } else {
      success.value = false
      message.value = data?.message || '签到失败'
      toast.error(message.value)
    }
  } catch (error) {
    success.value = false
    message.value = '网络错误，请重试'
    toast.error('签到失败：网络错误')
  } finally {
    loading.value = false
  }
})

const handleGoHome = () => {
  router.push('/student')
}
</script>
