<template>
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-2 text-xl font-bold text-slate-900 p-2">
      <span v-if="courseName">{{ courseName }}</span>
      <i v-if="courseName" class="pi pi-chevron-right text-sm text-slate-400"></i>
      <span v-if="experimentName">{{ experimentName }}</span>
    </div>
    <Select
      v-if="classes?.length && classes.length > 1"
      v-model="selectedClassCode"
      :options="classOptions"
      option-label="label"
      option-value="value"
      class="w-48"
    />
  </div>

  <Tabs v-model:value="activeTab">
    <TabList>
      <Tab value="attendance">签到管理</Tab>
      <Tab value="grading">学生批改</Tab>
      <Tab value="procedures">步骤列表</Tab>
      <Tab value="extensions">延长记录</Tab>
      <Tab value="statistics">步骤统计</Tab>
      <Tab value="quiz">课堂小测</Tab>
    </TabList>
    <TabPanels>
      <!-- 签到管理 -->
      <TabPanel value="attendance" lazy>
        <AttendanceTab v-if="activeTab === 'attendance'" :class-experiment-id="classExperimentId" :class-code="effectiveClassCode" />
      </TabPanel>

      <!-- 学生批改 -->
      <TabPanel value="grading" lazy>
        <GradingTab
          v-if="effectiveClassCode && classExperimentId && courseId && experimentId && activeTab === 'grading'"
          :class-code="effectiveClassCode"
          :class-experiment-id="classExperimentId"
          :course-id="courseId"
          :experiment-id="experimentId"
          :enable="true"
        />
      </TabPanel>

      <!-- 步骤列表 -->
      <TabPanel value="procedures" lazy>
        <ProcedureListTab v-if="experimentId && effectiveClassCode && activeTab === 'procedures'"
          :experiment-id="experimentId" :class-experiment-id="classExperimentId" :class-code="effectiveClassCode" />
      </TabPanel>

      <!-- 延长记录 -->
      <TabPanel value="extensions" lazy>
        <ExtensionRecordsTab v-if="experimentId && activeTab === 'extensions'"
          :experiment-id="experimentId" :class-experiment-id="classExperimentId" :class-code="effectiveClassCode" />
      </TabPanel>

      <!-- 步骤统计 -->
      <TabPanel value="statistics" lazy>
        <StatisticsTab
          v-if="classExperimentId && experimentId && effectiveClassCode && activeTab === 'statistics'"
          :class-experiment-id="classExperimentId"
          :experiment-id="experimentId"
          :class-code="effectiveClassCode"
        />
      </TabPanel>

      <!-- 课堂小测 -->
      <TabPanel value="quiz" lazy>
        <ClassroomQuizTab
          v-if="classExperimentId && activeTab === 'quiz'"
          :class-code="effectiveClassCode"
          :class-experiment-id="classExperimentId"
        />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Select from 'primevue/select'
import { useQueryClassExperimentClasses } from '@/features/teacher/experiment/attendance/hooks/useQueryClassExperimentClasses'

const router = useRouter()
const AttendanceTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ AttendanceTab }) => AttendanceTab)
)

const GradingTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ GradingTab }) => GradingTab)
)

const ProcedureListTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ ProcedureListTab }) => ProcedureListTab)
)

const ExtensionRecordsTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ ExtensionRecordsTab }) => ExtensionRecordsTab)
)

const StatisticsTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ StatisticsTab }) => StatisticsTab)
)

const ClassroomQuizTab = defineAsyncComponent(() =>
  import('@/features/teacher/class-experiment/components').then(({ ClassroomQuizTab }) => ClassroomQuizTab)
)
const route = useRoute('/teacher/class-experiments/[classExperimentId]/detail')

const classExperimentId = Number(route.params.classExperimentId)
const courseName = (route.query.courseName as string) || ''
const experimentName = (route.query.experimentName as string) || ''
const experimentId = route.query.experimentId ? Number(route.query.experimentId) : undefined
const courseId = route.query.courseId ? String(route.query.courseId) : undefined

// 获取该班级实验绑定的班级列表
const { data: classes } = useQueryClassExperimentClasses(classExperimentId)

// "全部班级"的哨兵值（不能用空字符串，PrimeVue 会视为未选中）
const ALL_CLASSES = '__ALL__'

// 班级下拉选项，首项为"全部班级"
const classOptions = computed(() => [
  { label: '全部班级', value: ALL_CLASSES },
  ...(classes.value ?? []).map((c) => ({
    label: c.className,
    value: c.classCode,
  })),
])

// 选中的班级（用于 Select v-model），持久化到 URL query 中以跨 tab 保持
const selectedClassCode = computed({
  get: () => {
    const queryClassCode = route.query.classCode as string | undefined
    if (queryClassCode) return queryClassCode
    // 仅一个班级时自动选中
    if (classes.value?.length === 1) return classes.value[0]!.classCode
    return ALL_CLASSES
  },
  set: (newClassCode) => {
    router.replace({
      query: {
        ...route.query,
        classCode: newClassCode === ALL_CLASSES ? undefined : newClassCode,
      },
    })
  },
})

// 实际传给子组件的 classCode，全部班级时为 undefined
const effectiveClassCode = computed(() =>
  selectedClassCode.value === ALL_CLASSES ? undefined : selectedClassCode.value,
)

const activeTab = computed({
  get: () => {
    const tab = route.query.activeTab as string
    return tab || 'attendance'
  },
  set: (newTab) => {
    router.replace({
      query: {
        ...route.query,
        activeTab: newTab,
      },
    })
  }
})
</script>
