<template>
  <div class="p-1">
    <Card>
      <template #content>
        <div class="mb-4 flex items-center justify-between">
          <h1 class="text-xl font-bold text-slate-900">用户列表</h1>
          <Button label="导入用户" icon="pi pi-upload" @click="goToImport" />
        </div>
        <UserListTable />
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import { useRouter } from 'vue-router'
import { UserListTable } from '@/features/teacher/user'
import { navigateToUserImport } from '@/features/teacher/shared'

const router = useRouter()

const goToImport = () => {
  navigateToUserImport(router)
}
</script>
