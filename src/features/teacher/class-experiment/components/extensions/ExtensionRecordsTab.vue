<template>
  <div v-if="extensionsQuery.isLoading.value" class="flex justify-center p-8">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
  </div>
  <div v-else-if="extensionsList.length === 0" class="text-center p-8 text-slate-500">
    暂无延长记录
  </div>
  <div v-else>
    <DataTable :value="extensionsList" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]" paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条">
      <Column header="姓名" sortable>
        <template #body="slotProps">
          {{ slotProps.data.studentUsername }}
        </template>
      </Column>
      <Column field="studentUsername" header="学生学号" sortable />
      <Column header="步骤" sortable :sortField="(data) => String(getProcedureNumber(data.experimentalProcedureId))">
        <template #body="slotProps">
          {{ getProcedureLabel(slotProps.data.experimentalProcedureId) }}
        </template>
      </Column>
      <Column header="新截止时间">
        <template #body="slotProps">
          {{ getExtensionDeadline(slotProps.data) }}
        </template>
      </Column>
      <Column field="teacherUsername" header="操作教师" sortable />
      <Column header="操作" style="width: 100px">
        <template #body="slotProps">
          <Button
            icon="pi pi-trash"
            severity="danger"
            outlined
            size="small"
            v-tooltip.top="'删除记录'"
            :loading="deleteExtensionMutation.isPending.value"
            @click="handleConfirmDelete(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import type { StudentProcedureExtension } from '@/core/api/generated'
import { useQueryClassExperiments } from '@/features/teacher/class/hooks/useQueryClassExperiments'
import { useQueryExtensions, useDeleteExtension } from '@/features/teacher/experiment/procedure/hooks'
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'

interface Props {
  experimentId?: number
  classExperimentId?: number
  classCode?: string
}

const props = defineProps<Props>()

const confirm = useConfirm()
const toast = useToast()

// 查询延长记录
const extensionsQuery = useQueryExtensions(computed(() => ({})))
const deleteExtensionMutation = useDeleteExtension()
const classExperimentsQuery = useQueryClassExperiments(computed(() => props.classCode))

// 查询步骤列表用于过滤延长记录（传入 classExperimentId 获取时间配置）
const proceduresQuery = useQueryProceduresByExperiment(
  computed(() => props.experimentId),
  { classExperimentId: computed(() => props.classExperimentId) }
)

const extensionsList = computed(() => {
  const data = extensionsQuery.data.value
  if (!data) return []
  const procedures = proceduresQuery.data.value || []
  const procedureIds = procedures.map((p) => p.id)
  const records = Array.isArray(data.records) ? data.records : (Array.isArray(data) ? data : [])
  return records.filter((r: StudentProcedureExtension) => procedureIds.includes(r.experimentalProcedureId))
})

const experimentStartTime = computed(() => {
  const experiments = classExperimentsQuery.query.data.value || []
  const currentExperiment = experiments.find((item) => item.classExperimentId === props.classExperimentId)
  return currentExperiment?.startTime
})

// 根据步骤 ID 获取步骤标签
const getProcedureLabel = (procedureId: number | undefined) => {
  if (!procedureId) return '-'
  const procedures = proceduresQuery.data.value || []
  const procedure = procedures.find((p) => p.id === procedureId)
  if (!procedure) return `步骤 ${procedureId}`
  return `步骤 ${procedure.number}${procedure.remark ? ` - ${procedure.remark}` : ''}`
}

// 根据步骤 ID 获取步骤序号
const getProcedureNumber = (procedureId: number | undefined) => {
  if (!procedureId) return 0
  const procedures = proceduresQuery.data.value || []
  const procedure = procedures.find((p) => p.id === procedureId)
  return procedure?.number ?? 0
}

const getProcedureDeadline = (procedureId: number | undefined) => {
  if (!experimentStartTime.value || !procedureId) return null

  const procedures = proceduresQuery.data.value || []
  const procedure = procedures.find((item) => item.id === procedureId)
  if (!procedure) return null

  const totalMinutes = (procedure.offsetMinutes || 0) + (procedure.durationMinutes || 0)
  return dayjs(experimentStartTime.value).add(totalMinutes, 'minute')
}

// 获取延长记录的新截止时间
const getExtensionDeadline = (extension: StudentProcedureExtension) => {
  const deadline = getProcedureDeadline(extension.experimentalProcedureId)
  if (!deadline) return '-'
  if (!extension.extendedMinutes) return deadline.format('YYYY/MM/DD HH:mm')

  // 计算新截止时间 = 原截止时间 + 延长时间（分钟）
  const newDeadline = deadline.add(extension.extendedMinutes, 'minute')
  return newDeadline.format('YYYY/MM/DD HH:mm')
}

// 确认删除延长记录
const handleConfirmDelete = (extension: StudentProcedureExtension) => {
  confirm.require({
    message: `确定要删除该延长记录吗？学生 ${extension.studentUsername} 的 ${extension.extendedMinutes} 分钟延长时间将被取消。`,
    header: '删除确认',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: '取消',
    acceptLabel: '删除',
    acceptClass: 'p-button-danger',
    accept: () => handleDelete(extension),
  })
}

const handleDelete = async (extension: StudentProcedureExtension) => {
  if (!extension.id) return
  await deleteExtensionMutation.mutateAsync(extension.id)
  toast.add({ severity: 'success', summary: '成功', detail: '延长记录已删除', life: 3000 })
  extensionsQuery.refetch()
}
</script>
