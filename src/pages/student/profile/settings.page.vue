<template>
  <MobileLayout title="设置">
    <div class="space-y-4">
      <Card>
        <template #title>
          <div class="flex items-center gap-2">
            <i class="pi pi-user text-gray-600" />
            <span>账户设置</span>
          </div>
        </template>
        <template #content>
          <div class="space-y-1">
            <div
              class="flex items-center justify-between py-3 px-2 cursor-pointer active:bg-gray-50 rounded"
              @click="handleChangePassword"
            >
              <span class="text-sm text-gray-900">修改密码</span>
              <i class="pi pi-chevron-right text-gray-400 text-sm" />
            </div>
          </div>
        </template>
      </Card>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import MobileLayout from '@/features/student/shared/components/MobileLayout.vue'

const router = useRouter()

function handleChangePassword() {
  router.push('/student/profile/password')
}
</script>
