<template>
  <div class="p-1">
    <Card>
      <template #header>
          <h1 class="text-xl font-bold text-slate-900">批量导入用户</h1>
      </template>
      <template #content>
        <UserImportForm @success="handleSuccess" />
      </template>
    </Card>
        <UserListTable />
  </div>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import UserImportForm from '@/features/teacher/user/components/UserImportForm.vue'
import UserListTable from '@/features/teacher/user/components/UserListTable.vue'
import { useQueryUserPage } from '@/features/teacher/user/hooks'
const { query } = useQueryUserPage({
  current: 1,
  size: 10,
})
const handleSuccess = () => {
  // 成功后,刷新列表
  query.refetch()
}
</script>