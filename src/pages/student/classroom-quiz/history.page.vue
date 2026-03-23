<template>
  <MobileLayout title="小测历史">
    <div class="space-y-4">
      <div class="pb-2 border-b border-gray-100">
        <p class="text-sm text-slate-500">查看已完成的课堂小测</p>
      </div>

      <ClassroomQuizHistoryList :class-experiment-id="classExperimentId" />
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MobileLayout from '@/features/student/shared/components/MobileLayout.vue'
import ClassroomQuizHistoryList from '@/features/student/experiments/components/ClassroomQuizHistoryList.vue'

const route = useRoute()

// 从路由参数获取 classExperimentId
const classExperimentId = computed(() => {
  const id = route.query.classExperimentId as string
  return id ? Number(id) : undefined
})
</script>
