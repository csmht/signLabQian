<template>
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-2 text-xl font-bold text-slate-900 p-2">
      <span v-if="courseName">{{ courseName }}</span>
      <i v-if="courseName" class="pi pi-chevron-right text-sm text-slate-400"></i>
      <span v-if="experimentName">{{ experimentName }}</span>
      <i v-if="experimentName" class="pi pi-chevron-right text-sm text-slate-400"></i>
      <span>{{ className }}</span>
    </div>
    <Button label="返回" icon="pi pi-arrow-left" severity="secondary" @click="handleBack" />
  </div>

  <Tabs v-model:value="activeTab">
    <TabList>
      <Tab value="attendance">签到管理</Tab>
      <Tab value="grading">学生批改</Tab>
      <Tab value="procedures">步骤列表</Tab>
      <Tab value="extensions">延长记录</Tab>
      <Tab value="statistics">步骤统计</Tab>
    </TabList>
    <TabPanels>
      <!-- 签到管理 -->
      <TabPanel value="attendance">
        <AttendanceTab
          v-if="experimentIdForQuery"
          :class-code="classCode"
          :experiment-id="experimentIdForQuery"
          :enable="true"
          :class-experiment-id="classExperimentId"
        />
      </TabPanel>

      <!-- 学生批改 -->
      <TabPanel value="grading">
        <GradingTab
          :class-code="classCode"
          :course-id="courseId"
          :experiment-id="experimentIdForStats"
          :enable="true"
        />
      </TabPanel>

      <!-- 步骤列表 -->
      <TabPanel value="procedures">
        <ProcedureListTab
          :experiment-id="experimentIdForStats"
          :experiment-start-time="experimentStartTime"
          @one-click-extend="handleOneClickExtend"
          @extend-procedure="handleExtendProcedure"
        />
      </TabPanel>

      <!-- 延长记录 -->
      <TabPanel value="extensions">
        <ExtensionRecordsTab :procedures-list="proceduresList" />
      </TabPanel>

      <!-- 步骤统计 -->
      <TabPanel value="statistics">
        <StatisticsTab
          :class-code="classCode"
          :experiment-id="experimentIdForStats"
          :enable="true"
          @extend-time="handleExtendTime"
        />
      </TabPanel>
    </TabPanels>
  </Tabs>

  <!-- 延长时间对话框 -->
  <ExtendTimeDialog ref="extendTimeDialogRef" />

  <!-- 确认对话框 -->
  <ConfirmDialog />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Button from 'primevue/button'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import ConfirmDialog from 'primevue/confirmdialog'
import { useToast } from 'primevue/usetoast'
import type { TeacherProcedureDetailResponse, StudentCompletionInfo } from '@/core/api/generated'
import { useQueryClassExperimentDetail } from '@/features/teacher/class/hooks/useQueryClassExperimentDetail'
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'
import ExtendTimeDialog from '@/features/teacher/class-experiment/components/ExtendTimeDialog.vue'
import AttendanceTab from '@/features/teacher/class-experiment/components/AttendanceTab.vue'
import GradingTab from '@/features/teacher/class-experiment/components/GradingTab.vue'
import ProcedureListTab from '@/features/teacher/class-experiment/components/ProcedureListTab.vue'
import ExtensionRecordsTab from '@/features/teacher/class-experiment/components/ExtensionRecordsTab.vue'
import StatisticsTab from '@/features/teacher/class-experiment/components/StatisticsTab.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()

// 类型守卫函数：安全访问 route params
const getClassCode = (): string => {
  const params = route.params as Record<string, string>
  return params.classCode || ''
}

const getClassExperimentId = (): string => {
  const params = route.params as Record<string, string>
  return params.classExperimentId || ''
}

const classCode = computed(getClassCode)
const classExperimentId = computed(() => Number(getClassExperimentId()))

// 从 query 获取三层级信息
const courseName = computed(() => {
  const name = route.query.courseName as string
  return name || ''
})

const experimentName = computed(() => {
  const name = route.query.experimentName as string
  return name || ''
})

const className = computed(() => {
  const name = route.query.className as string
  return name || '实验详情'
})

const activeTab = ref('attendance')

// 实验 ID（用于查询）
const experimentIdForQuery = computed(() => {
  const id = route.query.experimentId
  return id ? String(id) : ''
})

const experimentIdForStats = computed(() => {
  const id = route.query.experimentId
  return id ? Number(id) : undefined
})

// 查询实验详情获取 courseId 和实验开始时间
const experimentDetailQuery = useQueryClassExperimentDetail(
  classCode,
  experimentIdForQuery
)

const courseId = computed(() => {
  const data = experimentDetailQuery.data.value
  // courseId 在 API 中是字符串类型，但可能存储的是数字 ID
  return data?.courseId ? String(data.courseId) : undefined
})
const experimentStartTime = computed(() => experimentDetailQuery.data.value?.startTime)

// 查询步骤列表
const proceduresQuery = useQueryProceduresByExperiment(experimentIdForStats)
const proceduresList = computed(() => {
  const data = proceduresQuery.data.value
  if (!data) return []
  return Array.isArray(data) ? data : []
})

// 延长时间对话框
const extendTimeDialogRef = ref<InstanceType<typeof ExtendTimeDialog>>()

// 从签到数据获取学生列表（通过 AttendanceTab 组件事件获取）
const allStudentsRef = ref<{ studentUsername: string; studentName: string }[]>([])

// 一键延长
const handleOneClickExtend = () => {
  if (!experimentStartTime.value) {
    toast.add({ severity: 'warn', summary: '提示', detail: '无法获取实验开始时间', life: 3000 })
    return
  }

  if (allStudentsRef.value.length === 0) {
    toast.add({ severity: 'warn', summary: '提示', detail: '暂无学生数据', life: 3000 })
    return
  }

  const procedureList = proceduresList.value.map((p) => ({
    id: p.id!,
    number: p.number!,
    type: p.type!,
    remark: p.remark,
    offsetMinutes: p.offsetMinutes,
    durationMinutes: p.durationMinutes,
  }))

  extendTimeDialogRef.value?.open(allStudentsRef.value, experimentIdForStats.value!, procedureList, experimentStartTime.value)
}

// 按步骤延长
const handleExtendProcedure = (procedure: TeacherProcedureDetailResponse) => {
  if (!experimentStartTime.value) {
    toast.add({ severity: 'warn', summary: '提示', detail: '无法获取实验开始时间', life: 3000 })
    return
  }

  if (allStudentsRef.value.length === 0) {
    toast.add({ severity: 'warn', summary: '提示', detail: '暂无学生数据', life: 3000 })
    return
  }

  const procedureList = proceduresList.value.map((p) => ({
    id: p.id!,
    number: p.number!,
    type: p.type!,
    remark: p.remark,
    offsetMinutes: p.offsetMinutes,
    durationMinutes: p.durationMinutes,
  }))

  extendTimeDialogRef.value?.open(allStudentsRef.value, experimentIdForStats.value!, procedureList, experimentStartTime.value, procedure.id)
}

// 批量延长时间
const handleExtendTime = (students: StudentCompletionInfo[]) => {
  if (students.length === 0) return
  if (!experimentStartTime.value) {
    toast.add({ severity: 'warn', summary: '提示', detail: '无法获取实验开始时间', life: 3000 })
    return
  }

  const studentsList = students.map((s) => ({
    studentUsername: s.studentUsername!,
    studentName: s.studentName!,
  }))

  const procedureList = proceduresList.value.map((p) => ({
    id: p.id!,
    number: p.number!,
    type: p.type!,
    remark: p.remark,
    offsetMinutes: p.offsetMinutes,
    durationMinutes: p.durationMinutes,
  }))

  extendTimeDialogRef.value?.open(studentsList, experimentIdForStats.value!, procedureList, experimentStartTime.value)
}

const handleBack = () => {
  router.back()
}
</script>
