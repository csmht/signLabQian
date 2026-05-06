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
            <span>时间：{{ formatClassroomQuizTimeLimit(quiz.quizTimeLimit) }}</span>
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
            @click="handleGenerateQR"
          />
        </div>
      </div>
    </div>

    <!-- 创建小测对话框 -->
    <CreateClassroomQuizDialog ref="createQuizDialogRef" :classExperimentId="classExperimentId" @created="handleQuizCreated" />

    <!-- 统计详情对话框 -->
    <ClassroomQuizStatisticsDialog v-model:visible="statisticsDialogVisible" :quiz-id="currentQuizId" />

    <!-- 二维码对话框 -->
    <Dialog v-model:visible="qrDialogVisible" header="课堂小测二维码" modal :draggable="false">
      <div class="text-center">
        <div v-if="qrCodeUrl" class="mb-4">
          <QrcodeVue :value="qrCodeUrl" :size="200" level="H" />
        </div>
        <p class="text-sm text-slate-600">请学生使用微信扫码参与小测</p>
      </div>
      <template #footer>
        <Button label="关闭" severity="secondary" @click="qrDialogVisible = false" />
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
import { useToast } from 'primevue/usetoast'
import dayjs from 'dayjs'
import QrcodeVue from 'qrcode.vue'
import { useQueryClassroomQuizHistory, useStartClassroomQuiz, useEndClassroomQuiz, type ClassroomQuiz } from '@/features/teacher/class-experiment/hooks/useClassroomQuiz'
import CreateClassroomQuizDialog from './CreateClassroomQuizDialog.vue'
import ClassroomQuizStatisticsDialog from './ClassroomQuizStatisticsDialog.vue'
import { formatClassroomQuizTimeLimit } from '@/features/shared/utils/classroomQuiz'

interface Props {
  classCode?: string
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

const handleQuizCreated = () => {
  // 创建成功后刷新列表
  historyQuery.refetch()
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

const handleGenerateQR = () => {
  if (!props.classExperimentId || !props.classCode) return

  try {
    // 构建二维码 URL（使用 VITE_PREFIX_PATH 作为基础路径）
    const prefixPath = import.meta.env.VITE_PREFIX_PATH || ''
    const baseURL = window.location.origin
    qrCodeUrl.value = `${baseURL}${prefixPath}/student/classroom-quiz?classExperimentId=${props.classExperimentId}&classCode=${encodeURIComponent(props.classCode)}`
    qrDialogVisible.value = true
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
