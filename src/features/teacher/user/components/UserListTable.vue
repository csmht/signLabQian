<template>
  <div class="space-y-4">
    <!-- 搜索栏 -->
    <div class="flex flex-wrap items-center gap-2">
      <InputText
        v-model="searchUsername"
        placeholder="搜索用户名"
        class="w-40"
        @keyup.enter="handleSearch"
      />
      <InputText
        v-model="searchName"
        placeholder="搜索姓名"
        class="w-40"
        @keyup.enter="handleSearch"
      />
      <Select
        v-model="searchRole"
        :options="roleOptions"
        option-label="label"
        option-value="value"
        placeholder="选择角色"
        class="w-32"
        @change="handleSearch"
      />
      <InputText
        v-model="searchDepartment"
        placeholder="搜索院系"
        class="w-40"
        @keyup.enter="handleSearch"
      />
      <Button label="搜索" icon="pi pi-search" @click="handleSearch" />
      <Button label="重置" icon="pi pi-times" outlined @click="handleReset" />
    </div>

    <!-- 表格 -->
    <DataTable
      :value="users"
      :loading="query.isPending.value"
      striped-rows
      lazy
      paginator
      :rows="size"
      :total-records="total"
      @page="onPageChange"
      :rows-per-page-options="[10, 20, 50]"
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条"
    >
      <Column field="username" header="用户名" />
      <Column field="name" header="姓名" />
      <Column field="role" header="角色">
        <template #body="slotProps">
          <Tag :value="slotProps.data.role" :severity="getRoleSeverity(slotProps.data.role)" />
        </template>
      </Column>
      <Column :field="(row:UserResponse) => row.department??'-'" header="院系" />
      <Column :field="(row:UserResponse) => row.major??'-'" header="专业" />
      <Column field="createTime" header="创建时间">
        <template #body="slotProps">
          <span>{{ slotProps.data.createTime ? dayjs(slotProps.data.createTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
        </template>
      </Column>
      <Column header="操作">
        <template #body="slotProps">
          <Button
            label="重置密码"
            icon="pi pi-refresh"
            severity="danger"
            text
            @click="handleResetPassword(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- 重置密码确认对话框 -->
    <Dialog
      v-model:visible="resetPasswordDialogVisible"
      modal
      header="重置密码"
      :style="{ width: '25rem' }"
    >
      <div class="flex flex-col gap-4">
        <p>确定要重置用户 <span class="font-bold">{{ selectedUser?.username }}</span> 的密码吗？</p>
        <p class="text-sm text-gray-600">密码将重置为：<span class="font-mono">syjx@{{ selectedUser?.username?.slice(-4) }}</span></p>
      </div>
      <template #footer>
        <Button label="取消" text @click="resetPasswordDialogVisible = false" />
        <Button
          label="确定"
          :loading="resetPasswordMutation.isPending.value"
          @click="confirmResetPassword"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import dayjs from 'dayjs'
import type { DataTablePageEvent } from 'primevue/datatable'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import { useQueryUserPage, useResetPassword } from '@/hooks/teacher/user'
import type { UserResponse } from '@/core/api/generated'

// 搜索条件
const searchUsername = ref<string>()
const searchName = ref<string>()
const searchRole = ref<string>()
const searchDepartment = ref<string>()

// 角色选项
const roleOptions = [
  { label: '学生', value: 'STUDENT' },
  { label: '教师', value: 'TEACHER' },
  { label: '管理员', value: 'ADMIN' },
]

// 查询用户列表
const { query, users, total, size, current, username, name, role, department } = useQueryUserPage({
  current: 1,
  size: 10,
})

// 重置密码 mutation
const resetPasswordMutation = useResetPassword()

// 重置密码对话框
const resetPasswordDialogVisible = ref(false)
const selectedUser = ref<UserResponse | null>(null)

// 打开重置密码对话框
const handleResetPassword = (user: UserResponse) => {
  selectedUser.value = user
  resetPasswordDialogVisible.value = true
}

// 确认重置密码
const confirmResetPassword = () => {
  if (!selectedUser.value?.username) return

  resetPasswordMutation.mutate([selectedUser.value.username], {
    onSuccess: () => {
      resetPasswordDialogVisible.value = false
      selectedUser.value = null
    },
  })
}

// 分页变化处理
const onPageChange = (event: DataTablePageEvent) => {
  current.value = event.page! + 1
  size.value = event.rows
}

// 搜索处理
const handleSearch = () => {
  current.value = 1
  username.value = searchUsername.value
  name.value = searchName.value
  role.value = searchRole.value
  department.value = searchDepartment.value
}

// 重置处理
const handleReset = () => {
  searchUsername.value = undefined
  searchName.value = undefined
  searchRole.value = undefined
  searchDepartment.value = undefined
  handleSearch()
}

// 获取角色标签颜色
const getRoleSeverity = (role?: string) => {
  switch (role) {
    case 'STUDENT':
      return 'info'
    case 'TEACHER':
      return 'success'
    case 'ADMIN':
      return 'danger'
    default:
      return 'secondary'
  }
}
</script>
