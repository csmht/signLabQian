<template>
  <div class="p-1">
    <Card>
      <template #header>
          <h1 class="text-xl font-bold text-slate-900">批量导入用户</h1>
      </template>
      <template #content>
        <UserImportForm />
      </template>
    </Card>
        <UserListTable />
  </div>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import UserImportForm from '@/features/teacher/user/components/UserImportForm.vue'
import UserListTable from '@/features/teacher/user/components/UserListTable.vue'
</script>
