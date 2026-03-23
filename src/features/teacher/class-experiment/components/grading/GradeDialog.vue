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

    <div v-else class="rounded border border-dashed border-amber-300 bg-amber-50 px-4 py-6 text-center text-amber-700">
      <p class="font-medium">当前无法展示步骤详情</p>
      <p class="mt-2 text-sm">{{ detailUnavailableReason || '缺少步骤类型信息，仍可直接保存评分。' }}</p>
    </div>

    <div class="mt-4 space-y-3 rounded border border-slate-200 bg-slate-50 p-4">
      <h4 class="text-sm font-medium text-slate-700">批改信息</h4>
      <div class="space-y-2">
        <label class="text-sm text-slate-600">评分 <span class="text-red-500">*</span></label>
        <InputNumber
          v-model="gradeForm.score"
          :min="0"
          :max="100"
          :use-grouping="false"
          placeholder="请输入 0-100 分"
          class="w-full"
        />
      </div>
      <div class="space-y-2">
        <label class="text-sm text-slate-600">教师评语</label>
        <Textarea
          v-model="gradeForm.teacherComment"
          rows="3"
          class="w-full"
          placeholder="请输入评语（可选）"
        />
      </div>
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
} from '@/features/teacher/class-experiment/hooks'
import type { GradeForm } from '@/features/teacher/class-experiment/types'
import { GRADE_DIALOG_TITLE } from '@/features/teacher/class-experiment/constants'
import { toast } from '@/core/utils/toast'
import VideoProcedureDetail from '@/features/teacher/class-experiment/components/procedures/VideoProcedureDetail.vue'
import DataCollectionProcedureDetail from '@/features/teacher/class-experiment/components/procedures/DataCollectionProcedureDetail.vue'
import TopicProcedureDetail from '@/features/teacher/class-experiment/components/procedures/TopicProcedureDetail.vue'

// ==================== 对话框状态 ====================
const visible = ref(false)
const currentProcedureId = ref<number>()
const currentStudentUsername = ref<string>()
const currentProcedureType = ref<number | undefined>()
const currentSubmissionId = ref<number>()
const detailUnavailableReason = ref<string>('')

const gradeForm = reactive<GradeForm>({
  score: null,
  teacherComment: null,
})

const gradeMutation = useGradeSubmission()
const emit = defineEmits<{
  (e: 'success'): void
}>()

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
  submissionId: number
  procedureId: number
  studentUsername: string
  classCode: string
  courseId: string
  experimentId: number
  procedureType?: number
  detailUnavailableReason?: string
  score?: number | null
  teacherComment?: string | null
}

function open(params: OpenParams) {
  currentSubmissionId.value = params.submissionId
  currentProcedureId.value = params.procedureId
  currentStudentUsername.value = params.studentUsername
  courseIdRef.value = params.courseId
  experimentIdRef.value = params.experimentId
  currentProcedureType.value = params.procedureType
  detailUnavailableReason.value = params.detailUnavailableReason || ''
  gradeForm.score = params.score ?? null
  gradeForm.teacherComment = params.teacherComment ?? null
  visible.value = true
}

function close() {
  visible.value = false
  detailUnavailableReason.value = ''
}

defineExpose({ open, close })

// ==================== 批改逻辑 ====================
const handleGrade = async () => {
  if (!currentSubmissionId.value) {
    toast.error('缺少提交记录 ID，无法保存批改结果')
    return
  }
  if (gradeForm.score === null) {
    toast.warn('请先填写评分')
    return
  }

  try {
    await gradeMutation.mutateAsync({
      submissionId: currentSubmissionId.value,
      score: gradeForm.score ?? undefined,
      teacherComment: gradeForm.teacherComment ?? undefined,
    })
    close()
    emit('success')
  } catch (error: unknown) {
    if (!(error instanceof Error && error.message)) {
      toast.error('保存批改结果失败，请重试')
    }
  }
}
</script>
