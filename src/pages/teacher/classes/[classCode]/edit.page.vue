<template>
  <div class="p-1">
    <Card>
      <template #content>
        <div class="mb-4 flex items-center justify-between">
          <h1 class="text-xl font-bold text-slate-900">{{ pageTitle }}</h1>
          <Button label="返回" icon="pi pi-arrow-left" severity="secondary" @click="$router.back()" />
        </div>

        <!-- 班级名称编辑 -->
        <ClassInfoEditor :class-code="classCode" :initial-class-name="pageTitle" />

        <!-- Tabs：学生和实验 -->
        <Tabs v-model:value="activeTab">
          <TabList>
            <Tab value="students">学生管理</Tab>
            <Tab value="experiments">实验管理</Tab>
          </TabList>
          <TabPanels>
            <!-- 学生标签页 -->
            <TabPanel value="students" lazy>
              <StudentManagement ref="studentManagementRef" :class-code="classCode" />
            </TabPanel>

            <!-- 实验标签页 -->
            <TabPanel value="experiments" lazy>
              <ExperimentManagement :class-code="classCode" :class-name="pageTitle" />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Card from 'primevue/card'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import Button from 'primevue/button'
import ClassInfoEditor from '@/features/teacher/class/components/ClassInfoEditor.vue'
import StudentManagement from '@/features/teacher/class/components/StudentManagement.vue'
import ExperimentManagement from '@/features/teacher/class/components/ExperimentManagement.vue'

const router = useRouter()
const route = useRoute()

// 类型守卫函数：安全访问 route params
function getClassCode(): string {
  const params = route.params as Record<string, string>
  return params.classCode || ''
}

const classCode = getClassCode()

// 从 query 获取标题参数
const pageTitle = (route.query.tabbarName || '班级详情') as string

type TabValue = 'students' | 'experiments'
const activeTab = computed<TabValue>({
  get:()=>{
    return route.query.activeTab as TabValue || 'students'
  },
  set:(newValue) => {
    router.replace({ query: { ...route.query, activeTab: newValue } })
  }
})
</script>
