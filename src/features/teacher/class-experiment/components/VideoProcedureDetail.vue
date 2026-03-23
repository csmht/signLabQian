<template>
  <div class="space-y-4">

    <!-- 视频详情 -->
    <Card v-if="data.videoDetail">
      <template #title>视频信息</template>
      <template #content>
        <div class="space-y-3">
          <div v-if="data.videoDetail.title">
            <p class="text-sm text-slate-600">视频标题</p>
            <p class="font-medium">{{ data.videoDetail.title }}</p>
          </div>
        </div>
      </template>
    </Card>

    <!-- 教师评语 -->
    <Card v-if="data.teacherComment">
      <template #title>教师评语</template>
      <template #content>
        <p class="text-sm text-slate-700">{{ data.teacherComment }}</p>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import type { StudentVideoProcedureDetailResponse } from '@/core/api/generated'

interface Props {
  data: StudentVideoProcedureDetailResponse
}

const props = defineProps<Props>()

</script>
