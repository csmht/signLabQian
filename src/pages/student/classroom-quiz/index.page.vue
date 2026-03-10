<template>
  <MobileLayout title="课堂小测">
    <div class="p-4 space-y-4">
      <!-- 副标题 -->
      <div class="pb-2 border-b border-gray-100">
        <p class="text-sm text-slate-500">请在规定时间内完成答题</p>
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
        :class-code="classCode"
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
      <ClassroomQuizResult v-if="quizData" :quiz-data="quizData" />
      <template #footer>
        <Button label="关闭" outlined @click="showResult = false" />
      </template>
    </Dialog>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import { useToast } from 'primevue/usetoast'
import MobileLayout from '@/features/student/components/MobileLayout.vue'
import { useQueryCurrentQuiz, useSubmitQuiz, useQueryQuizDetail } from '@/features/student/experiments/hooks'
import ClassroomQuizView from '@/features/student/experiments/components/ClassroomQuizView.vue'
import ClassroomQuizResult from '@/features/student/experiments/components/ClassroomQuizResult.vue'

const route = useRoute()
const toast = useToast()

// 从路由参数获取 classExperimentId 或 quizId
const classExperimentId = computed(() => {
  const id = route.query.classExperimentId as string | undefined
  return id ? Number(id) : undefined
})

const quizId = computed(() => {
  const id = route.query.quizId as string | undefined
  return id ? Number(id) : undefined
})

// 班级代码（从 localStorage 或其他地方获取）
const classCode = ref('') // TODO: 从用户信息中获取

// 根据参数决定使用哪个查询
// 优先使用 quizId（扫码进入），其次使用 classExperimentId
const useQuizIdMode = computed(() => !!quizId.value)

const quizQueryByClassExperimentId = useQueryCurrentQuiz(classExperimentId, {
  enable: computed(() => !!classExperimentId.value && !useQuizIdMode.value)
})

const quizQueryByQuizId = useQueryQuizDetail(quizId, {
  enable: computed(() => useQuizIdMode.value)
})

const quizQuery = computed(() => useQuizIdMode.value ? quizQueryByQuizId : quizQueryByClassExperimentId)
const quizData = computed(() => quizQuery.value.data.value)

// 提交答案
const submitMutation = useSubmitQuiz()

const handleSubmitQuiz = async (answers: { topicId?: number; answer?: string }[]) => {
  if (!quizData.value?.quizId || !classCode.value) {
    toast.add({ severity: 'error', summary: '错误', detail: '缺少必要参数', life: 3000 })
    return
  }

  await submitMutation.mutateAsync({
    quizId: quizData.value.quizId,
    answers: answers as { topicId?: number; answer?: string }[],
    classCode: classCode.value,
  })

  // 刷新数据
  if (useQuizIdMode.value) {
    quizQueryByQuizId.refetch()
  } else {
    quizQueryByClassExperimentId.refetch()
  }
}

const showResult = ref(false)
</script>
