<template>
  <div v-if="proceduresQuery.isLoading.value" class="flex justify-center p-8">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
  </div>
  <div v-else-if="proceduresList.length === 0" class="text-center p-8 text-slate-500">
    暂无步骤数据
  </div>
  <div v-else class="space-y-4">
    <!-- 一键延长按钮 -->
    <div class="flex justify-end">
      <Button
        label="一键延长"
        severity="info"
        outlined
        icon="pi pi-clock"
        @click="handleOneClickExtend"
      />
    </div>
    <DataTable :value="proceduresList" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]">
      <Column field="number" header="步骤序号" style="width: 100px" />
      <Column field="type" header="步骤类型">
        <template #body="slotProps">
          {{ getProcedureTypeText(slotProps.data.type) }}
        </template>
      </Column>
      <Column field="remark" header="步骤描述" />
      <Column field="durationMinutes" header="持续时间">
        <template #body="slotProps">
          {{ slotProps.data.durationMinutes ? `${slotProps.data.durationMinutes} 分钟` : '-' }}
        </template>
      </Column>
      <Column header="截止时间">
        <template #body="slotProps">
          {{ formatDeadline(calculateProcedureDeadline(slotProps.data)) }}
        </template>
      </Column>
      <Column header="操作" style="width: 120px">
        <template #body="slotProps">
          <Button
            label="延长时间"
            size="small"
            outlined
            icon="pi pi-clock"
            @click="handleExtendProcedure(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import { formatDateTime } from '@/features/shared/utils/formatters'
import type { TeacherProcedureDetailResponse } from '@/core/api/generated'
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'
import { getProcedureTypeText } from '@/features/teacher/class-experiment/utils/statistics'

interface Props {
  experimentId?: number
  experimentStartTime?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  oneClickExtend: []
  extendProcedure: [procedure: TeacherProcedureDetailResponse]
}>()

const proceduresQuery = useQueryProceduresByExperiment(computed(() => props.experimentId))

const proceduresList = computed(() => {
  const data = proceduresQuery.data.value
  if (!data) return []
  return Array.isArray(data) ? data : []
})

// 计算步骤截止时间
const calculateProcedureDeadline = (procedure: TeacherProcedureDetailResponse) => {
  if (!props.experimentStartTime) return null
  const start = new Date(props.experimentStartTime)
  const offsetMinutes = procedure.offsetMinutes || 0
  const durationMinutes = procedure.durationMinutes || 0
  const totalMinutes = offsetMinutes + durationMinutes
  const deadline = new Date(start.getTime() + totalMinutes * 60 * 1000)
  return deadline
}

// 格式化截止时间
const formatDeadline = (deadline: Date | null) => {
  if (!deadline) return '-'
  return formatDateTime(deadline.toISOString())
}

const handleOneClickExtend = () => {
  emit('oneClickExtend')
}

const handleExtendProcedure = (procedure: TeacherProcedureDetailResponse) => {
  emit('extendProcedure', procedure)
}
</script>
