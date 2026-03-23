<template>
  <Dialog v-model:visible="visible" header="小测统计" :modal="true" :style="{ width: '90vw'}">
    <div v-if="statisticsQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="!statisticsData" class="text-center p-8 text-slate-500">
      暂无统计数据
    </div>
    <div v-else class="space-y-6">
      <ClassroomQuizStatisticsOverview :data="statisticsData" />
      <ClassroomQuizTopicStatisticsTable :topics="statisticsData.topicStatistics" />
      <ClassroomQuizStudentAnswersTable :answers="statisticsData.studentAnswers" @view-detail="handleViewDetail" />
    </div>

    <div class="mt-6 flex justify-end">
      <Button label="关闭" outlined @click="visible = false" />
    </div>
  </Dialog>

  <ClassroomQuizStudentDetailDialog v-model:visible="detailVisible" :quiz-id="props.quizId"
    :student-username="currentStudentUsername" />
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import Dialog from 'primevue/dialog'
import ClassroomQuizStatisticsOverview from './ClassroomQuizStatisticsOverview.vue'
import ClassroomQuizTopicStatisticsTable from './ClassroomQuizTopicStatisticsTable.vue'
import ClassroomQuizStudentAnswersTable from './ClassroomQuizStudentAnswersTable.vue'
import ClassroomQuizStudentDetailDialog from './ClassroomQuizStudentDetailDialog.vue'
import { useQueryClassroomQuizStatistics } from '@/features/teacher/class-experiment/hooks/useClassroomQuiz'

const props = defineProps<{
  quizId?: number
}>()

const visible = defineModel<boolean>('visible', { default: false })

const statisticsQuery = useQueryClassroomQuizStatistics(
  computed(() => props.quizId),
)
const statisticsData = computed(() => statisticsQuery.data.value)

const detailVisible = ref(false)
const currentStudentUsername = ref<string>()

const handleViewDetail = (studentUsername?: string) => {
  if (!studentUsername) return
  currentStudentUsername.value = studentUsername
  detailVisible.value = true
}

watch(detailVisible, (isVisible) => {
  if (!isVisible) {
    currentStudentUsername.value = undefined
  }
})
</script>
