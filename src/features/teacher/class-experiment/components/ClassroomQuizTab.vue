<template>
  <div class="space-y-4">
    <!-- 头部操作栏 -->
    <div class="flex items-center justify-between">
      <div class="text-sm text-slate-600">
        <span v-if="historyList.length > 0">共 {{ historyList.length }} 个小测</span>
        <span v-else>暂无小测记录</span>
      </div>
      <Button
        label="创建小测"
        icon="pi pi-plus"
        size="small"
        @click="handleCreateQuiz"
      />
    </div>

    <!-- 小测列表 -->
    <div v-if="historyQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="historyList.length === 0" class="text-center p-8 text-slate-500">
      <i class="pi pi-inbox text-4xl text-slate-300 mb-2"></i>
      <p>暂无小测记录</p>
      <p class="text-sm mt-1">点击右上角按钮创建新小测</p>
    </div>
    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="quiz in historyList"
        :key="quiz.id"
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
            <span>限时：{{ quiz.quizTimeLimit }} 分钟</span>
          </div>
          <div class="flex items-center gap-2">
            <i class="pi pi-calendar"></i>
            <span>创建：{{ quiz.createdTime ? dayjs(quiz.createdTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
          </div>
          <div v-if="quiz.startTime" class="flex items-center gap-2">
            <i class="pi pi-play"></i>
            <span>开始：{{ dayjs(quiz.startTime).format('YYYY/MM/DD HH:mm') }}</span>
          </div>
          <div v-if="quiz.endTime" class="flex items-center gap-2">
            <i class="pi pi-stop"></i>
            <span>结束：{{ dayjs(quiz.endTime).format('YYYY/MM/DD HH:mm') }}</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            v-if="quiz.status === 0"
            label="开始小测"
            icon="pi pi-play"
            size="small"
            severity="success"
            outlined
            @click="handleStartQuiz(quiz)"
          />
          <Button
            v-if="quiz.status === 1"
            label="结束小测"
            icon="pi pi-stop"
            size="small"
            severity="danger"
            outlined
            @click="handleEndQuiz(quiz)"
          />
          <Button
            v-if="quiz.status === 2"
            label="查看统计"
            icon="pi pi-chart-bar"
            size="small"
            severity="info"
            outlined
            @click="handleViewStatistics(quiz)"
          />
          <Button
            v-if="quiz.status === 1 || quiz.status === 2"
            label="生成二维码"
            icon="pi pi-qrcode"
            size="small"
            outlined
            @click="handleGenerateQR(quiz)"
          />
        </div>
      </div>
    </div>

    <!-- 创建小测对话框 -->
    <CreateClassroomQuizDialog ref="createQuizDialogRef" @created="handleQuizCreated" />

    <!-- 统计详情对话框 -->
    <ClassroomQuizStatisticsDialog v-model:visible="statisticsDialogVisible" :quiz-id="currentQuizId" />

    <!-- 二维码对话框 -->
    <Dialog v-model:visible="qrDialogVisible" header="课堂小测二维码" :modal="true">
      <div class="text-center">
        <div v-if="qrCodeUrl" class="mb-4">
          <img :src="qrCodeUrl" alt="二维码" class="mx-auto max-w-xs" />
        </div>
        <p class="text-sm text-slate-600">请学生使用微信扫码参与小测</p>
        <p v-if="qrSeconds" class="mt-2 text-xs text-slate-500">二维码有效期：{{ qrSeconds }} 秒</p>
      </div>
      <div class="mt-4 flex justify-end">
        <Button label="关闭" outlined @click="qrDialogVisible = false" />
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import dayjs from 'dayjs'
import { useQueryClassroomQuizHistory, useStartClassroomQuiz, useEndClassroomQuiz, type ClassroomQuiz } from '../hooks/useClassroomQuiz'
import CreateClassroomQuizDialog from './CreateClassroomQuizDialog.vue'
import ClassroomQuizStatisticsDialog from './ClassroomQuizStatisticsDialog.vue'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

const toast = useToast()

// 查询历史小测列表
const historyQuery = useQueryClassroomQuizHistory(
  computed(() => props.classExperimentId),
  { enable: computed(() => !!props.classExperimentId) }
)

const historyList = computed(() => historyQuery.data.value || [])

// 创建小测对话框
const createQuizDialogRef = ref<InstanceType<typeof CreateClassroomQuizDialog>>()

const handleCreateQuiz = () => {
  createQuizDialogRef.value?.open()
}

const handleQuizCreated = (quizId: number) => {
  // 创建成功后刷新列表
  historyQuery.refetch()
  // 自动开始小测
  handleStartQuiz({ id: quizId } as ClassroomQuiz)
}

// 开始/结束小测
const startQuizMutation = useStartClassroomQuiz()
const endQuizMutation = useEndClassroomQuiz()

const handleStartQuiz = async (quiz: ClassroomQuiz) => {
  if (!quiz.id) return
  await startQuizMutation.mutateAsync(quiz.id)
  historyQuery.refetch()
}

const handleEndQuiz = async (quiz: ClassroomQuiz) => {
  if (!quiz.id) return
  await endQuizMutation.mutateAsync(quiz.id)
  historyQuery.refetch()
}

// 查看统计
const statisticsDialogVisible = ref(false)
const currentQuizId = ref<number>()

const handleViewStatistics = (quiz: ClassroomQuiz) => {
  if (!quiz.id) return
  currentQuizId.value = quiz.id
  statisticsDialogVisible.value = true
}

// 生成二维码
const qrDialogVisible = ref(false)
const qrCodeUrl = ref<string>()
const qrSeconds = ref<number>()

const handleGenerateQR = async (quiz: ClassroomQuiz) => {
  if (!quiz.classExperimentId) return

  try {
    // 获取签到二维码（需要 classCode 和 experimentId）
    // 注意：这里使用 quiz 关联的班级实验 ID，实际使用时需要从父组件获取 classCode 和 experimentId
    toast.add({ severity: 'info', summary: '提示', detail: '二维码功能待集成到具体实验环境', life: 3000 })

    // TODO: 需要从父组件传入 classCode 和 experimentId
    // const response = await getApiQrTeacherByClassExperiment({
    //   query: {
    //     classCode: props.classCode,
    //     experimentId: props.experimentId,
    //   },
    //   client,
    // })
    //
    // const qrData = response.data?.data
    // if (qrData?.fileKey) {
    //   // 构建二维码 URL（指向学生端答题页面）
    //   const baseURL = import.meta.env.VITE_APP_BASE_URL || window.location.origin
    //   qrCodeUrl.value = `${baseURL}/student/classroom-quiz?classExperimentId=${quiz.classExperimentId}`
    //   qrSeconds.value = qrData.seconds || 300
    //   qrDialogVisible.value = true
    // }
  } catch (error) {
    toast.add({ severity: 'error', summary: '错误', detail: '生成二维码失败', life: 3000 })
  }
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
</script>
