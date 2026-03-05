<template>
  <Dialog v-model:visible="visible" :header="GRADE_DIALOG_TITLE" :modal="true" :style="{ maxWidth: '100vw' }">
    <div v-if="isLoading" class="text-center py-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
      <p class="mt-2">加载中...</p>
    </div>
    <div v-else-if="procedureDetail" class="space-y-4">
      <!-- 基本信息 -->
      <Card>
        <template #title>基本信息</template>
        <template #content>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-if="'studentUsername' in procedureDetail">
              <p class="text-sm text-slate-600">学生用户名</p>
              <p class="font-medium">{{ procedureDetail.studentUsername || '-' }}</p>
            </div>
            <div>
              <p class="text-sm text-slate-600">步骤类型</p>
              <p class="font-medium">{{ getProcedureTypeText(procedureDetail.type) }}</p>
            </div>
            <div>
              <p class="text-sm text-slate-600">步骤序号</p>
              <p class="font-medium">{{ procedureDetail.number ?? '-' }}</p>
            </div>
            <div v-if="'submissionTime' in procedureDetail">
              <p class="text-sm text-slate-600">提交时间</p>
              <p class="font-medium">{{ formatDateTime(procedureDetail.submissionTime) }}</p>
            </div>
            <div v-if="'isCompleted' in procedureDetail">
              <p class="text-sm text-slate-600">完成状态</p>
              <Tag :value="procedureDetail.isCompleted ? '已完成' : '未完成'" :severity="procedureDetail.isCompleted ? 'success' : 'secondary'" />
            </div>
          </div>
        </template>
      </Card>

      <!-- 得分和评语 -->
      <Card>
        <template #title>批改信息</template>
        <template #content>
          <div class="space-y-4">
            <div>
              <label class="mb-2 block text-sm font-medium text-slate-700">
                {{ SCORE_LABEL }} <span class="text-red-500">*</span>
              </label>
              <InputNumber v-model="gradeForm.score" :min="0" :max="100" fluid />
            </div>
            <div v-if="'teacherComment' in procedureDetail && procedureDetail.teacherComment">
              <p class="text-sm text-slate-600">原评语</p>
              <p class="font-medium">{{ procedureDetail.teacherComment }}</p>
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-slate-700">
                {{ COMMENT_LABEL }}
              </label>
              <Textarea v-model="gradeForm.teacherComment" rows="4" fluid />
            </div>
          </div>
        </template>
      </Card>

      <!-- 答题情况（题库类步骤） -->
      <Card v-if="'topicAnswers' in procedureDetail && procedureDetail.topicAnswers && procedureDetail.topicAnswers.length > 0">
        <template #title>答题情况</template>
        <template #content>
          <div class="space-y-3">
            <div v-for="(answer, index) in procedureDetail.topicAnswers" :key="index" class="rounded-lg border p-3">
              <div class="mb-2 flex items-center justify-between">
                <p class="font-medium">第 {{ answer.number }} 题</p>
                <Tag :value="answer.isCorrect ? '正确' : '错误'" :severity="answer.isCorrect ? 'success' : 'danger'" size="small" />
              </div>
              <p class="text-sm text-slate-600">题目类型：{{ getTopicTypeText(answer.type) }}</p>
              <p class="mt-1 text-sm text-slate-700">题目内容：{{ answer.content }}</p>
              <div class="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span class="text-slate-600">学生答案：</span>
                  <span class="font-medium">{{ answer.studentAnswer || '-' }}</span>
                </div>
                <div>
                  <span class="text-slate-600">正确答案：</span>
                  <span class="font-medium text-green-600">{{ answer.correctAnswer || '-' }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>

      <!-- 图片附件 -->
      <Card v-if="'photos' in procedureDetail && procedureDetail.photos && procedureDetail.photos.length > 0">
        <template #title>图片附件</template>
        <template #content>
          <div class="grid grid-cols-2 gap-4">
            <div v-for="photo in procedureDetail.photos" :key="photo.id" class="rounded-lg border p-2">
              <p class="text-sm text-slate-600">{{ photo.originalFileName || '图片' }}</p>
              <a :href="getDownloadUrl(photo.downloadKey)" target="_blank" class="text-blue-600 hover:underline">查看图片</a>
            </div>
          </div>
        </template>
      </Card>

      <!-- 文档附件 -->
      <Card v-if="'documents' in procedureDetail && procedureDetail.documents && procedureDetail.documents.length > 0">
        <template #title>文档附件</template>
        <template #content>
          <div class="space-y-2">
            <div v-for="doc in procedureDetail.documents" :key="doc.id" class="flex items-center justify-between rounded-lg border p-2">
              <div>
                <p class="font-medium">{{ doc.originalFileName || '文档' }}</p>
                <p class="text-xs text-slate-600">{{ formatFileSize(doc.fileSize) }}</p>
              </div>
              <a :href="getDownloadUrl(doc.downloadKey)" target="_blank" class="text-blue-600 hover:underline">下载</a>
            </div>
          </div>
        </template>
      </Card>

      <!-- 文本答案 -->
      <Card v-if="'answer' in procedureDetail && procedureDetail.answer">
        <template #title>文本答案</template>
        <template #content>
          <p class="text-sm text-slate-700">{{ procedureDetail.answer }}</p>
        </template>
      </Card>
    </div>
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
import { useGradeSubmission, useQueryStudentProcedureCompletionDetail, useQueryStudentProcedureUncompleted } from '../hooks'
import type { GradeForm } from '../types'
import {
  GRADE_DIALOG_TITLE,
  SCORE_LABEL,
  COMMENT_LABEL,
} from '../constants'
import { getProcedureTypeText } from '@/features/teacher/class-experiment/utils/statistics'
import { formatDateTime } from '@/features/shared/utils/formatters'

// ==================== 对话框状态 ====================
const visible = ref(false)
const currentProcedureId = ref<number>()
const currentStudentUsername = ref<string>()

const gradeForm = reactive<GradeForm>({
  score: null,
  teacherComment: null,
})

const gradeMutation = useGradeSubmission()

// ==================== 查询步骤详情 ====================
const classCodeRef = ref<string>('')
const courseIdRef = ref<string>('')
const experimentIdRef = ref<number>()
const procedureDetailQuery = useQueryStudentProcedureCompletionDetail(
  currentStudentUsername,
  currentProcedureId,
  classCodeRef,
  {
    enable: computed(() => visible.value && !!currentProcedureId.value && !!currentStudentUsername.value && !!classCodeRef.value),
  }
)

// 如果已完成的查询没有数据，尝试查询未完成的步骤
const uncompletedQuery = useQueryStudentProcedureUncompleted(
  currentStudentUsername,
  currentProcedureId,
  courseIdRef,
  experimentIdRef,
  {
    enable: computed(() => visible.value && !!currentProcedureId.value && !!currentStudentUsername.value && !!courseIdRef.value && !!experimentIdRef.value && !procedureDetailQuery.data.value),
  }
)

const procedureDetail = computed(() => procedureDetailQuery.data.value || uncompletedQuery.data.value)
const isLoading = computed(() => procedureDetailQuery.isLoading.value || uncompletedQuery.isLoading.value)

// ==================== 对话框方法 ====================
interface OpenParams {
  procedureId: number
  studentUsername: string
  classCode: string
  courseId: string
  experimentId: number
  score?: number | null
  teacherComment?: string | null
}

function open(params: OpenParams) {
  currentProcedureId.value = params.procedureId
  currentStudentUsername.value = params.studentUsername
  classCodeRef.value = params.classCode
  courseIdRef.value = params.courseId
  experimentIdRef.value = params.experimentId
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

// ==================== 工具函数 ====================
const getTopicTypeText = (type?: number): string => {
  const typeMap: Record<number, string> = {
    0: '单选题',
    1: '多选题',
    2: '判断题',
    3: '填空题',
    4: '简答题',
  }
  return typeMap[type ?? 0] || '未知'
}

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const getDownloadUrl = (downloadKey?: string): string => {
  if (!downloadKey) return '#'
  // 根据实际后端 API 构建下载链接
  return `/api/download/${downloadKey}`
}
</script>
