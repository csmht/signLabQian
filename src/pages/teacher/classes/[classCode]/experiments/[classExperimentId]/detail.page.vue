<template>
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-2 text-xl font-bold text-slate-900 p-2">
      <span v-if="courseName">{{ courseName }}</span>
      <i v-if="courseName" class="pi pi-chevron-right text-sm text-slate-400"></i>
      <span v-if="experimentName">{{ experimentName }}</span>
    </div>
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
        <AttendanceTab v-if="activeTab === 'attendance'" :class-experiment-id="classExperimentId" :class-code="classCode"/>
      </TabPanel>

      <!-- 学生批改 -->
      <TabPanel value="grading" lazy>
        <GradingTab
          v-if="classCode && classExperimentId && courseId && experimentId && activeTab === 'grading'"
          :class-code="classCode"
          :class-experiment-id="classExperimentId"
          :course-id="courseId"
          :experiment-id="experimentId"
          :enable="true"
        />
      </TabPanel>

      <!-- 步骤列表 -->
      <TabPanel value="procedures" lazy>
        <ProcedureListTab v-if="experimentId && activeTab === 'procedures'"
          :experiment-id="experimentId" :class-experiment-id="classExperimentId" :class-code="classCode" />
      </TabPanel>

      <!-- 延长记录 -->
      <TabPanel value="extensions" lazy>
        <ExtensionRecordsTab v-if="experimentId && activeTab === 'extensions'"
          :experiment-id="experimentId" :class-experiment-id="classExperimentId" :class-code="classCode" />
      </TabPanel>

      <!-- 步骤统计 -->
      <TabPanel value="statistics" lazy>
        <StatisticsTab
          v-if="classExperimentId && experimentId && activeTab === 'statistics'"
          :class-experiment-id="classExperimentId"
          :experiment-id="experimentId"
          :class-code="classCode"
        />
      </TabPanel>

      <!-- 课堂小测 -->
      <TabPanel value="quiz" lazy>
        <ClassroomQuizTab
          v-if="classExperimentId && activeTab === 'quiz'"
          :class-code="classCode"
          :class-experiment-id="classExperimentId"
        />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
const route = useRoute('/teacher/classes/[classCode]/experiments/[classExperimentId]/detail')

const classCode = route.params.classCode
const classExperimentId = Number(route.params.classExperimentId)
const courseName = (route.query.courseName as string) || ''
const experimentName = (route.query.tabbarName as string) || ''
const experimentId = route.query.experimentId ? Number(route.query.experimentId) : undefined
const courseId = route.query.courseId ? String(route.query.courseId) : undefined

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
