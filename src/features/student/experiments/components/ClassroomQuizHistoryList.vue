<template>
  <div class="space-y-4">
    <!-- 头部 -->
    <div class="flex items-center justify-between">
      <div class="text-sm text-slate-600">
        <span v-if="historyList.length > 0">共 {{ historyList.length }} 个小测</span>
        <span v-else>暂无小测记录</span>
      </div>
    </div>

    <!-- 小测列表 -->
    <div v-if="historyQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="historyList.length === 0" class="text-center p-8 text-slate-500">
      <i class="pi pi-inbox text-4xl text-slate-300 mb-2"></i>
      <p>暂无小测记录</p>
    </div>
    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="quiz in historyList"
        :key="quiz.quizId"
        class="rounded-lg border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
      >
        <div class="mb-2 flex items-start justify-between">
          <h3 class="text-base font-semibold text-slate-900 line-clamp-1">{{ quiz.quizTitle }}</h3>
          <Tag :value="getStatusText(quiz.status)" :severity="getStatusSeverity(quiz.status)" size="small" />
        </div>
        <p class="mb-3 text-sm text-slate-600 line-clamp-2">{{ quiz.quizDescription || '无描述' }}</p>
        <div class="mb-3 space-y-1 text-xs text-slate-500">
          <div class="flex items-center gap-2">
            <i class="pi pi-clock"></i>
            <span>时间：{{ formatClassroomQuizTimeLimit(quiz.quizTimeLimit) }}</span>
          </div>
          <div v-if="quiz.submissionTime" class="flex items-center gap-2">
            <i class="pi pi-calendar"></i>
            <span>提交：{{ formatDateTime(quiz.submissionTime) }}</span>
          </div>
          <div v-if="quiz.score !== undefined" class="flex items-center gap-2">
            <i class="pi pi-star"></i>
            <span class="font-medium text-slate-700">得分：{{ quiz.score }}</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            v-if="quiz.status === 2"
            label="查看答案"
            icon="pi pi-eye"
            size="small"
            severity="info"
            outlined
            @click="handleViewResult(quiz)"
          />
        </div>
      </div>
    </div>

    <!-- 结果查看对话框 -->
    <Dialog v-model:visible="resultDialogVisible" header="小测详情" :modal="true" :style="{ width: '100vw', maxWidth: '80vw' }">
      <div v-if="quizDetailQuery.isLoading.value" class="flex justify-center p-8">
        <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
      </div>
      <div v-else-if="quizDetailQuery.error.value" class="text-center p-8">
        <i class="pi pi-exclamation-triangle text-4xl text-red-400 mb-3"></i>
        <p class="text-red-600">答案加载失败</p>
        <Button
          label="重试"
          link
          size="small"
          @click="() => quizDetailQuery.refetch()"
        />
      </div>
      <ClassroomQuizResult v-else-if="quizDetailData" :quiz-data="quizDetailData" />
      <template #footer>
        <Button label="关闭" outlined @click="handleCloseResult" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import Tag from 'primevue/tag'
import dayjs from 'dayjs'
import { useQueryQuizDetail, useQueryQuizHistory } from '../hooks/useClassroomQuiz'
import ClassroomQuizResult from './ClassroomQuizResult.vue'
import { formatClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'
import type { StudentClassroomQuizDetailResponse } from '@/core/api/generated'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

// 查询历史小测列表
const historyQuery = useQueryQuizHistory(
  computed(() => props.classExperimentId),
  { enable: computed(() => !!props.classExperimentId) }
)

const historyList = computed(() => historyQuery.data.value || [])

// 结果查看对话框
const resultDialogVisible = ref(false)
const selectedQuizId = ref<number>()

const quizDetailQuery = useQueryQuizDetail(
  computed(() => resultDialogVisible.value ? selectedQuizId.value : undefined),
  { enable: computed(() => resultDialogVisible.value && !!selectedQuizId.value) }
)

const quizDetailData = computed(() => quizDetailQuery.data.value)

const handleViewResult = (quiz: StudentClassroomQuizDetailResponse) => {
  selectedQuizId.value = quiz.quizId
  resultDialogVisible.value = true
}

const handleCloseResult = () => {
  resultDialogVisible.value = false
  selectedQuizId.value = undefined
}

const getStatusText = (status?: number) => {
  switch (status) {
    case 0: return '未开始'
    case 1: return '进行中'
    case 2: return '已结束'
    default: return '未知'
  }
}

const getStatusSeverity = (status?: number) => {
  switch (status) {
    case 0: return 'secondary'
    case 1: return 'info'
    case 2: return 'success'
    default: return 'secondary'
  }
}

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  return dayjs(dateStr).format('YYYY/MM/DD HH:mm')
}
</script>
