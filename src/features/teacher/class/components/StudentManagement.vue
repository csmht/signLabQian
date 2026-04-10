<template>
  <div>
    <!-- 搜索栏 -->
    <div class="mb-4">
      <InputText
        v-model="searchKeyword"
        placeholder="搜索学号"
        class="flex-1"
        @keyup.enter="handleSearch"
      />
    </div>

    <!-- 学生列表 -->
    <DataTable
      :value="students"
      :paginator="true"
      :rows="pageSize"
      :loading="isLoading"
      :total-records="total"
      :rows-per-page-options="[10, 20, 50]"
      :lazy="true"
      @page="onPageChange"
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条"
    >
      <Column key="studentUsername" field="studentUsername" header="学号" />
      <Column key="studentName" field="studentName" header="姓名" />
      <Column key="bindTime" field="bindTime" header="绑定时间">
        <template #body="slotProps">
          {{ dayjs(slotProps.data.bindTime).format('YYYY/MM/DD HH:mm') }}
        </template>
      </Column>
      <Column key="actions" header="操作">
        <template #body="slotProps">
          <Button
            icon="pi pi-trash"
            outlined
            severity="danger"
            size="small"
            @click="confirmRemove(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import dayjs from 'dayjs'
import type { StudentClassRelationsResponse } from '@/core/api/generated'
import { useQueryStudentList } from '@/features/teacher/class/hooks/useQueryStudentList'
import { useUnbindStudents } from '@/features/teacher/class/hooks/useMutateClassStudents'

const props = defineProps<{
  classCode: string
}>()

const confirm = useConfirm()
const toast = useToast()

const {
  current,
  size: pageSize,
  searchKeyword,
  students,
  total,
  isLoading,
  query,
} = useQueryStudentList({ current: 1, size: 10, classCode: props.classCode })

const unbindStudentsMutation = useUnbindStudents()

const onPageChange = (event: { page: number; rows: number }) => {
  current.value = event.page + 1
  pageSize.value = event.rows
}

const handleSearch = () => {
  current.value = 1
}

const confirmRemove = (student: StudentClassRelationsResponse) => {
  confirm.require({
    message: `确定要将学生"${student.studentUsername}"移出班级吗？`,
    header: '移除确认',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: '取消',
    acceptLabel: '移除',
    acceptClass: 'p-button-danger',
    accept: () => handleRemove(student),
  })
}

const handleRemove = async (student: StudentClassRelationsResponse) => {
  if (!student.studentUsername) return

  await unbindStudentsMutation.mutateAsync({
    path: { classCode: props.classCode },
    body: [student.studentUsername],
  })

  toast.add({ severity: 'success', summary: '成功', detail: '学生已移出班级', life: 3000 })
  query.refetch()
}

// 暴露刷新方法供父组件调用
defineExpose({
  refresh: () => query.refetch(),
})
</script>
