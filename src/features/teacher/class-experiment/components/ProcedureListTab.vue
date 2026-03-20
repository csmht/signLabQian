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

  <!-- 延长时间对话框 -->
  <ExtendTimeDialog ref="extendTimeDialogRef" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import dayjs from 'dayjs'
import type { TeacherProcedureDetailResponse } from '@/core/api/generated'
import { useQueryClassExperiments } from '@/features/teacher/class/hooks/useQueryClassExperiments'
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'
import { getProcedureTypeText } from '@/features/teacher/class-experiment/utils/statistics'
import ExtendTimeDialog from '@/features/teacher/class-experiment/components/ExtendTimeDialog.vue'
import { useQueryStudentList } from '../../class/hooks/useQueryStudentList'

interface Props {
  experimentId: number
  classExperimentId: number
  classCode: string
}

const props = defineProps<Props>()
const queryStudents = useQueryStudentList({
  classCode: props.classCode,
  pageable: false, // 获取全部学生列表用于延长时间时选择学生
})
const extendTimeDialogRef = ref<InstanceType<typeof ExtendTimeDialog>>()
const classExperimentsQuery = useQueryClassExperiments(computed(() => props.classCode))

const proceduresQuery = useQueryProceduresByExperiment(computed(() => props.experimentId),{
  classExperimentId: computed(() => props.classExperimentId), // 传入 classExperimentId 以获取教师视角的步骤详情
})

const proceduresList = computed(() => {
  const data = proceduresQuery.data.value
  if (!data) return []
  return Array.isArray(data) ? data : []
})

const experimentStartTime = computed(() => {
  const experiments = classExperimentsQuery.query.data.value || []
  const currentExperiment = experiments.find((item) => item.classExperimentId === props.classExperimentId)
  return currentExperiment?.startTime
})

// 计算步骤截止时间
const calculateProcedureDeadline = (procedure: TeacherProcedureDetailResponse) => {
  if (!experimentStartTime.value) return null
  const start = new Date(experimentStartTime.value)
  const offsetMinutes = procedure.offsetMinutes || 0
  const durationMinutes = procedure.durationMinutes || 0
  const totalMinutes = offsetMinutes + durationMinutes
  const deadline = new Date(start.getTime() + totalMinutes * 60 * 1000)
  return deadline
}

// 格式化截止时间
const formatDeadline = (deadline: Date | null) => {
  if (!deadline) return '-'
  return dayjs(deadline).format('YYYY/MM/DD HH:mm')
}

// 一键延长：打开对话框，不传 procedureId 表示一键延长所有步骤
const handleOneClickExtend = () => {
  if (!props.experimentId || !experimentStartTime.value || !queryStudents.query.data.value?.records) return
  extendTimeDialogRef.value?.open(
    queryStudents.query.data.value.records, 
    props.experimentId,
    proceduresList.value.map((p) => ({
      id: p.id!,
      number: p.number!,
      type: p.type!,
      remark: p.remark ?? undefined,
      offsetMinutes: p.offsetMinutes ?? undefined,
      durationMinutes: p.durationMinutes ?? undefined,
    })),
    experimentStartTime.value,
    undefined, // 不传 procedureId 表示一键延长模式
  )
}

// 按步骤延长：打开对话框，传入 procedureId 表示按步骤延长
const handleExtendProcedure = (procedure: TeacherProcedureDetailResponse) => {
  if (!props.experimentId || !procedure.id || !experimentStartTime.value || !queryStudents.query.data.value?.records) return
  extendTimeDialogRef.value?.open(
    queryStudents.query.data.value.records, 
    props.experimentId,
    proceduresList.value.map((p) => ({
      id: p.id!,
      number: p.number!,
      type: p.type!,
      remark: p.remark ?? undefined,
      offsetMinutes: p.offsetMinutes ?? undefined,
      durationMinutes: p.durationMinutes ?? undefined,
    })),
    experimentStartTime.value,
    procedure.id, // 传入 procedureId 表示按步骤延长模式
  )
}
</script>
