<template>
  <!-- 筛选 -->
  <Card class="mb-4">
    <template #content>
      <div class="flex flex-wrap gap-4 items-center">
        <!-- 课程筛选 -->
        <div class="flex-1 min-w-50">
          <Select v-model="query.courseId" :options="courseOptions" option-label="label" option-value="value"
            placeholder="筛选课程" class="w-full" show-clear />
        </div>
      </div>
    </template>
  </Card>
  <Card>
    <template #content>
      <DataTable v-model:selection="query.experiments" :value="internalExperiments" :loading="internalLoading"
        selection-mode="multiple" :paginator="true" :rows="query.size.value" :total-records="query.total.value"
        lazy
        :rows-per-page-options="[10, 20, 50]"
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条"
        :pt="{ header: { class: 'px-0!' } }" @page="onPageChange">
        <template #header>
          <slot name="header" />
        </template>
        <Column key="selection" selection-mode="multiple" />
        <Column key="experimentName" field="experimentName" header="实验名称" />
        <Column key="courseName" field="courseName" header="课程" />
        <Column key="teacherUsername" field="teacherUsername" header="教师" />
        <Column key="percentage" field="percentage" header="分数占比 (%)" />
        <Column key="endTime" field="endTime" header="截止时间" />
        <Column key="actions" header="操作">
          <template #body="slotProps">
            <div class="flex gap-2">
              <Button icon="pi pi-pencil" outlined size="small"
                @click="navigateToExperimentEdit(router, slotProps.data)" />
              <Button icon="pi pi-trash" outlined severity="danger" size="small" @click="handleDelete(slotProps.data)"
                :loading="deleteMutation.isPending.value" />
            </div>
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useQueryExperimentPage } from '@/hooks/teacher/experiment'
import { useDeleteExperiment } from '@/hooks/teacher/experiment'
import type { ExperimentResponse, CourseResponse } from '@/core/api/generated'
import type { DataTablePageEvent } from 'primevue/datatable'
import { useRouter } from 'vue-router'
import {
  navigateToExperimentEdit,
} from '@/utils/navigation'
import { useQueryCourseAll } from '@/hooks/teacher/course'

const router = useRouter()


const { query: courseQuery } = useQueryCourseAll()

// 课程选项
const courseOptions = computed(() => {
  const courses = courseQuery.data.value?.records || []
  return courses.map((c: CourseResponse) => ({
    label: c.courseName || '',
    value: c.courseId || '',
  }))
})


// 表格内部调用 mutation
const deleteMutation = useDeleteExperiment()
const confirm = useConfirm()

const query = useQueryExperimentPage({
  current: 1,
  size: 10,
})

const internalExperiments = computed(() => {
  return query.experiments.value || []
})

const internalLoading = computed(() => {
  return query.isLoading.value
})


// 分页处理
const onPageChange = (event: DataTablePageEvent) => {
  query.current.value = event.page + 1
  query.size.value = event.rows
}

// 删除处理
const handleDelete = (experiment: ExperimentResponse) => {
  const experimentId = experiment.id
  if (!experimentId) return

  confirm.require({
    message: `确定要删除实验"${experiment.experimentName}"吗？此操作不可撤销。`,
    header: '删除确认',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: '取消',
    acceptLabel: '删除',
    acceptClass: 'p-button-danger',
    accept: async () => {
      await deleteMutation.mutateAsync({
        path: { experimentId },
      })
      query.refetch()
    },
  })
}

</script>
