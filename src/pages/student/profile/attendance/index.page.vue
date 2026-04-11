<template>
  <MobileLayout title="签到管理">
    <Tabs v-model:value="activeTab" pt:tabList:class="justify-center" pt:tab:class="flex-1">
      <TabList>
        <Tab value="records">签到记录</Tab>
        <Tab value="stats">签到统计</Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="records" lazy>
          <AttendanceList />
        </TabPanel>
        <TabPanel value="stats" lazy>
          <AttendanceStats />
        </TabPanel>
      </TabPanels>
    </Tabs>
  </MobileLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MobileLayout from '@/features/student/shared/components/MobileLayout.vue'
import AttendanceList from '@/features/student/attendance/components/AttendanceList.vue'
import AttendanceStats from '@/features/student/attendance/components/AttendanceStats.vue'

const route = useRoute()
const router = useRouter()
const activeTab = computed({
  get: () => (route.query.activeTab as string) || 'records',
  set: (newTab) => {
    router.replace({ query: { ...route.query, activeTab: newTab } })
  }
})
</script>
