<template>
  <div class="p-1">
    <Card>
      <template #content>
        <div class="mb-4">
          <h1 class="text-xl font-bold text-slate-900">批量导入用户</h1>
        </div>
        <UserImportForm @success="handleSuccess" />
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import UserImportForm from '@/features/teacher/user/components/UserImportForm.vue'

const handleSuccess = () => {
  // 成功后由表单组件处理跳转
}
</script>
