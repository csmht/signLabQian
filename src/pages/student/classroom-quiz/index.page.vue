<template>
  <MobileLayout title="课堂小测">
    <div class="p-4 space-y-4">
      <!-- 副标题 -->
      <div class="flex items-center justify-between gap-3 pb-2 border-b border-gray-100">
        <p class="text-sm text-slate-500">请在规定时间内完成答题</p>
        <Button
          v-if="classExperimentId"
          label="小测历史"
          size="small"
          @click="handleViewHistory"
        />
      </div>

      <!-- 加载状态 -->
    <div v-if="quizQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>

    <!-- 错误状态 -->
    <div v-else-if="quizQuery.error.value" class="text-center p-8">
      <i class="pi pi-exclamation-triangle text-4xl text-red-400 mb-3"></i>
      <p class="text-red-600">加载失败</p>
      <Button
        label="重试"
        link
        size="small"
        @click="() => quizQuery.refetch()"
      />
    </div>

    <!-- 无数据状态 -->
    <div v-else-if="!quizData" class="text-center p-8">
      <i class="pi pi-inbox text-4xl text-slate-300 mb-3"></i>
      <p class="text-slate-500">暂无小测信息</p>
    </div>

    <!-- 答题内容 -->
    <template v-else>
      <!-- 未开始状态 -->
      <div v-if="quizData.status === 0" class="text-center p-8">
        <i class="pi pi-clock text-4xl text-blue-400 mb-3"></i>
        <h3 class="text-lg font-medium text-slate-900 mb-2">小测未开始</h3>
        <p class="text-sm text-slate-500">请等待老师开始小测</p>
      </div>

      <!-- 进行中状态 -->
      <ClassroomQuizView
        v-else-if="quizData.status === 1"
        :quiz-data="quizData"
        :submitting="isSubmittingQuiz"
        @submit="handleSubmitQuiz"
      />

      <!-- 已结束状态 -->
      <div v-else-if="quizData.status === 2" class="text-center p-8">
        <i class="pi pi-check-circle text-4xl text-green-400 mb-3"></i>
        <h3 class="text-lg font-medium text-slate-900 mb-2">小测已结束</h3>
        <p v-if="quizData.isSubmitted" class="text-sm text-slate-500 mb-4">
          你已完成答题，得分：{{ quizData.score }}
        </p>
        <p v-else class="text-sm text-slate-500 mb-4">
          你未参与本次小测
        </p>
        <Button
          label="查看答案"
          severity="info"
          outlined
          @click="showResult = true"
        />
      </div>
    </template>

    <!-- 结果查看对话框 -->
    <Dialog v-model:visible="showResult" header="小测详情" :modal="true" :style="{ width: '100vw', maxWidth: '80vw' }">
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
        <Button label="关闭" outlined @click="showResult = false" />
      </template>
    </Dialog>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import { useToast } from 'primevue/usetoast'
import MobileLayout from '@/features/student/shared/components/MobileLayout.vue'
import { useQueryCurrentQuiz, useQueryQuizDetail, useSubmitQuiz } from '@/features/student/experiments/hooks'
import ClassroomQuizView from '@/features/student/experiments/components/ClassroomQuizView.vue'
import ClassroomQuizResult from '@/features/student/experiments/components/ClassroomQuizResult.vue'
import type { TopicAnswerItem } from '@/core/api/generated'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// 从路由参数获取 classExperimentId
const classExperimentId = (() => {
  const id = route.query.classExperimentId as string | undefined
  return id ? Number(id) : undefined
})()

const classExperimentIdRef = ref(classExperimentId)

const quizQueryByClassExperimentId = useQueryCurrentQuiz(classExperimentIdRef, {
  enable: ref(!!classExperimentId)
})

const quizQuery = computed(() => quizQueryByClassExperimentId)
const quizData = computed(() => quizQuery.value.data.value)
const showResult = ref(false)

const quizDetailQuizId = computed(() => {
  if (!showResult.value) {
    return undefined
  }

  return quizData.value?.quizId
})

const quizDetailQuery = useQueryQuizDetail(quizDetailQuizId, {
  enable: computed(() => showResult.value && !!quizData.value?.quizId),
})

const quizDetailData = computed(() => quizDetailQuery.data.value)

// 提交答案
const submitMutation = useSubmitQuiz()
const isSubmittingQuiz = computed(() => submitMutation.isPending.value)

const handleSubmitQuiz = async (answers: TopicAnswerItem[]) => {
  if (!quizData.value?.quizId || !classExperimentId) {
    toast.add({ severity: 'error', summary: '错误', detail: '缺少必要参数', life: 3000 })
    return
  }

  await submitMutation.mutateAsync({
    quizId: quizData.value.quizId,
    answers,
    classExperimentId,
  })

  // 刷新数据
  quizQueryByClassExperimentId.refetch()
}

const handleViewHistory = () => {
  if (!classExperimentId) {
    return
  }

  router.push({
    path: '/student/classroom-quiz/history',
    query: {
      classExperimentId,
      ...route.query,
    },
  })
}
</script>
