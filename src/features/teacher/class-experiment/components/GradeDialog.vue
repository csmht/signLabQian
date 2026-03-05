<template>
  <Dialog v-model:visible="visible" :header="GRADE_DIALOG_TITLE" :modal="true" :style="{ maxWidth: '100vw' }">
    <div v-if="isLoading" class="text-center py-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
      <p class="mt-2">加载中...</p>
    </div>

    <!-- 视频步骤详情 -->
    <VideoProcedureDetail
      v-else-if="currentProcedureType === 1 && videoData"
      :data="videoData"
    />

    <!-- 数据收集步骤详情 -->
    <DataCollectionProcedureDetail
      v-else-if="currentProcedureType === 2 && dataCollectionData"
      :data="dataCollectionData"
    />

    <!-- 题库步骤详情 -->
    <TopicProcedureDetail
      v-else-if="currentProcedureType === 3 && topicData"
      :data="topicData"
    />

    <div v-else class="text-center text-slate-500 py-8">
      <p>暂无详情</p>
    </div>

    <template #footer>
      <Button label="取消" outlined @click="close" />
      <Button label="保存" :loading="gradeMutation.isPending.value" @click="handleGrade" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import {
  useGradeSubmission,
  useQueryStudentVideoProcedureCompleted,
  useQueryStudentDataCollectionProcedureCompleted,
  useQueryStudentTopicProcedureCompleted,
} from '../hooks'
import type { GradeForm } from '../types'
import { GRADE_DIALOG_TITLE } from '../constants'
import VideoProcedureDetail from './VideoProcedureDetail.vue'
import DataCollectionProcedureDetail from './DataCollectionProcedureDetail.vue'
import TopicProcedureDetail from './TopicProcedureDetail.vue'

// ==================== 对话框状态 ====================
const visible = ref(false)
const currentProcedureId = ref<number>()
const currentStudentUsername = ref<string>()
const currentProcedureType = ref<number>()

const gradeForm = reactive<GradeForm>({
  score: null,
  teacherComment: null,
})

const gradeMutation = useGradeSubmission()

// ==================== 查询步骤详情 ====================
const courseIdRef = ref<string>('')
const experimentIdRef = ref<number>()

// 视频步骤查询
const videoQuery = useQueryStudentVideoProcedureCompleted(
  currentStudentUsername,
  currentProcedureId,
  courseIdRef,
  experimentIdRef,
  {
    enable: computed(() => visible.value && currentProcedureType.value === 1 && !!currentProcedureId.value && !!currentStudentUsername.value),
  }
)

// 数据收集步骤查询
const dataCollectionQuery = useQueryStudentDataCollectionProcedureCompleted(
  currentStudentUsername,
  currentProcedureId,
  courseIdRef,
  experimentIdRef,
  {
    enable: computed(() => visible.value && currentProcedureType.value === 2 && !!currentProcedureId.value && !!currentStudentUsername.value),
  }
)

// 题库步骤查询
const topicQuery = useQueryStudentTopicProcedureCompleted(
  currentStudentUsername,
  currentProcedureId,
  courseIdRef,
  experimentIdRef,
  {
    enable: computed(() => visible.value && currentProcedureType.value === 3 && !!currentProcedureId.value && !!currentStudentUsername.value),
  }
)

const videoData = computed(() => videoQuery.data.value)
const dataCollectionData = computed(() => dataCollectionQuery.data.value)
const topicData = computed(() => topicQuery.data.value)
const isLoading = computed(() => {
  if (currentProcedureType.value === 1) return videoQuery.isLoading.value
  if (currentProcedureType.value === 2) return dataCollectionQuery.isLoading.value
  if (currentProcedureType.value === 3) return topicQuery.isLoading.value
  return false
})

// ==================== 对话框方法 ====================
interface OpenParams {
  procedureId: number
  studentUsername: string
  classCode: string
  courseId: string
  experimentId: number
  procedureType: number
  score?: number | null
  teacherComment?: string | null
}

function open(params: OpenParams) {
  currentProcedureId.value = params.procedureId
  currentStudentUsername.value = params.studentUsername
  courseIdRef.value = params.courseId
  experimentIdRef.value = params.experimentId
  currentProcedureType.value = params.procedureType
  gradeForm.score = params.score ?? null
  gradeForm.teacherComment = params.teacherComment ?? null
  visible.value = true
}

function close() {
  visible.value = false
}

function emitSuccess() {
  // 将在父组件中通过 ref 调用时设置
}

defineExpose({ open, close, emitSuccess })

// ==================== 批改逻辑 ====================
const handleGrade = async () => {
  if (!currentProcedureId.value || gradeForm.score === null) {
    return
  }

  // TODO: 调用批改 API（需要后端提供根据 procedureId 批改的接口）
  // 暂时使用原有的 submissionId 方式
  console.warn('需要根据 procedureId 调用批改 API，当前使用 fallback 方案')

  visible.value = false
}
</script>
