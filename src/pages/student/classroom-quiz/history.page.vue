<template>
  <div class="space-y-4">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-slate-900">小测历史</h1>
        <p class="text-sm text-slate-500 mt-1">查看已完成的课堂小测</p>
      </div>
    </div>

    <!-- 小测历史列表 -->
    <ClassroomQuizHistoryList :class-experiment-id="classExperimentId" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ClassroomQuizHistoryList from '@/features/student/experiments/components/ClassroomQuizHistoryList.vue'

const route = useRoute()

// 从路由参数获取 classExperimentId
const classExperimentId = computed(() => {
  const id = route.query.classExperimentId as string
  return id ? Number(id) : undefined
})
</script>
