<template>
  <div v-if="statisticsQuery.isLoading.value" class="flex justify-center p-8">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
  </div>
  <div v-else-if="statisticsData" class="space-y-6">
    <!-- 概览统计 -->
    <Card>
      <template #title>实验概览</template>
      <template #content>
        <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div class="rounded-lg bg-blue-50 p-4 text-center">
            <p class="text-2xl font-bold text-blue-600">{{ statisticsData.totalStudents ?? 0 }}</p>
            <p class="text-sm text-slate-600">班级总人数</p>
          </div>
          <div class="rounded-lg bg-green-50 p-4 text-center">
            <p class="text-2xl font-bold text-green-600">{{ statisticsData.submittedCount ?? 0 }}</p>
            <p class="text-sm text-slate-600">已提交人数</p>
          </div>
          <div class="rounded-lg bg-purple-50 p-4 text-center">
            <p class="text-2xl font-bold text-purple-600">{{ formatCompletionRate(statisticsData.completionRate) }}</p>
            <p class="text-sm text-slate-600">完成率</p>
          </div>
          <div class="rounded-lg bg-orange-50 p-4 text-center">
            <p class="text-2xl font-bold text-orange-600">{{ statisticsData.averageScore?.toFixed(1) ?? '-' }}</p>
            <p class="text-sm text-slate-600">平均分</p>
          </div>
        </div>
      </template>
    </Card>

    <!-- 步骤完成统计 -->
    <Card>
      <template #title>步骤完成统计</template>
      <template #content>
        <DataTable
          :value="statisticsData.procedureStatistics"
          :paginator="true"
          :rows="10"
          :rows-per-page-options="[10, 20, 50]"
          responsiveLayout="scroll"
          paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条"
        >
          <Column field="number" header="步骤序号" style="width: 100px" />
          <Column field="type" header="步骤类型">
            <template #body="slotProps">
              {{ getProcedureTypeText(slotProps.data.type) }}
            </template>
          </Column>
          <Column field="remark" header="步骤描述" />
          <Column field="completedCount" header="完成人数" style="width: 100px">
            <template #body="slotProps">
              <Badge :value="slotProps.data.completedCount ?? 0" severity="success" />
            </template>
          </Column>
          <Column field="notCompletedCount" header="未完成人数" style="width: 120px">
            <template #body="slotProps">
              <Badge :value="slotProps.data.notCompletedCount ?? 0" severity="warn" />
            </template>
          </Column>
          <Column field="completionRate" header="完成率" style="width: 120px">
            <template #body="slotProps">
              <div class="flex items-center gap-2">
                <ProgressBar
                  :value="(slotProps.data.completionRate ?? 0) * 100"
                  :showValue="false"
                  style="width: 60px; height: 8px"
                />
                <span class="text-sm">{{ formatCompletionRate(slotProps.data.completionRate) }}</span>
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- 学生完成情况 -->
    <Card>
      <template #title>
        <div class="flex items-center justify-between">
          <span>学生完成情况</span>
          <Button
            v-if="selectedStudentsForExtend.length > 0"
            :label="`延长时间 (${selectedStudentsForExtend.length}人)`"
            size="small"
            severity="info"
            outlined
            icon="pi pi-clock"
            @click="handleExtendTime"
          />
        </div>
      </template>
      <template #content>
        <DataTable
          v-model:selection="selectedStudentsForExtend"
          :value="statisticsData.studentCompletions"
          :paginator="true"
          :rows="10"
          :rows-per-page-options="[10, 20, 50]"
          responsiveLayout="scroll"
          dataKey="studentUsername"
          paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条"
        >
          <Column selectionMode="multiple" style="width: 3rem" />
          <Column field="studentName" header="姓名" sortable />
          <Column field="studentUsername" header="学号" sortable />
          <Column field="progress" header="进度" sortable>
            <template #body="slotProps">
              <div class="flex items-center gap-2">
                <ProgressBar
                  :value="calculateProgressPercentage(slotProps.data.progress)"
                  :showValue="false"
                  style="width: 80px; height: 8px"
                />
                <span class="text-sm">{{ slotProps.data.progress ?? '0%' }}</span>
              </div>
            </template>
          </Column>
          <Column field="completedCount" header="已完成步骤" sortable>
            <template #body="slotProps">
              {{ slotProps.data.completedCount ?? 0 }} / {{ slotProps.data.totalCount ?? 0 }}
            </template>
          </Column>
          <Column field="totalScore" header="总得分" sortable>
            <template #body="slotProps">
              <Tag
                :value="slotProps.data.totalScore ?? '-'"
                :severity="slotProps.data.totalScore !== undefined ? 'success' : 'secondary'"
              />
            </template>
          </Column>
          <Column field="lastSubmissionTime" header="最后提交时间" sortable>
            <template #body="slotProps">
              {{ dayjs(slotProps.data.lastSubmissionTime).format('YYYY/MM/DD HH:mm') }}
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
  <div v-else class="text-center p-8 text-slate-500">
    暂无统计数据
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from 'primevue/card'
import Badge from 'primevue/badge'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import ProgressSpinner from 'primevue/progressspinner'
import dayjs from 'dayjs'
import type { StudentCompletionInfo } from '@/core/api/generated'
import { useQueryClassExperiments } from '@/features/teacher/class/hooks/useQueryClassExperiments'
import { useQueryStatistics } from '@/features/teacher/class-experiment/hooks'
import { getProcedureTypeText, formatCompletionRate } from '@/features/teacher/class-experiment/utils/statistics'
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'

interface Props {
  classExperimentId: number
  experimentId?: number
  classCode: string
}

const props = defineProps<Props>()

interface ExtendTimeEmitData {
  students: StudentCompletionInfo[]
  experimentStartTime: string
  procedureList: Array<{
    id: number
    number: number
    type: number
    remark?: string
    offsetMinutes?: number
    durationMinutes?: number
  }>
}

const emit = defineEmits<{
  extendTime: [data: ExtendTimeEmitData]
}>()

const statisticsQuery = useQueryStatistics(
  computed(() => props.classExperimentId),
)
const classExperimentsQuery = useQueryClassExperiments(computed(() => props.classCode))

const proceduresQuery = useQueryProceduresByExperiment(computed(() => props.experimentId), {
  classExperimentId: computed(() => props.classExperimentId),
})

const statisticsData = computed(() => statisticsQuery.data.value)

const proceduresList = computed(() => {
  const data = proceduresQuery.data.value
  if (!data) return []
  return Array.isArray(data) ? data : []
})

// 实验开始时间
const experimentStartTime = computed(() => {
  const experiments = classExperimentsQuery.query.data.value || []
  const currentExperiment = experiments.find((item) => item.classExperimentId === props.classExperimentId)
  return currentExperiment?.startTime || null
})

const selectedStudentsForExtend = ref<StudentCompletionInfo[]>([])

// 计算进度条百分比值
const calculateProgressPercentage = (progress?: string): number => {
  if (!progress) return 0
  const match = progress.match(/(\d+)\/(\d+)/)
  if (match) {
    const completed = Number.parseInt(match[1] ?? '0', 10)
    const total = Number.parseInt(match[2] ?? '0', 10)
    if (total === 0) return 0
    return (completed / total) * 100
  }
  return Number.parseFloat(progress.replace('%', '') || '0')
}

// 格式化步骤列表用于延长功能
const formatProcedureListForExtend = () => {
  return proceduresList.value.map((p) => ({
    id: p.id!,
    number: p.number!,
    type: p.type!,
    remark: p.remark ?? undefined,
    offsetMinutes: p.offsetMinutes ?? undefined,
    durationMinutes: p.durationMinutes ?? undefined,
  }))
}

const handleExtendTime = () => {
  if (!experimentStartTime.value) return
  emit('extendTime', {
    students: selectedStudentsForExtend.value,
    experimentStartTime: experimentStartTime.value,
    procedureList: formatProcedureListForExtend(),
  })
}
</script>
