<template>
  <Dialog v-model:visible="visible" header="学生批改" :modal="true" :style="{ maxWidth: '100vw' }">
    <div v-if="classExperiment" class="flex h-full gap-4">
      <!-- 左侧：学生列表 -->
      <div class="w-1/3 overflow-y-auto border-r border-slate-200 pr-4">
        <h3 class="mb-4 text-lg font-semibold text-slate-900">学生列表</h3>
        <div v-if="students.isLoading" class="text-center text-slate-500">
          <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
          <p class="mt-2">{{ LOADING_MESSAGE }}</p>
        </div>
        <div v-else-if="students.isError.value" class="space-y-3 text-center text-slate-500">
          <p>{{ LOAD_SUBMISSIONS_ERROR_MESSAGE }}</p>
          <Button :label="RETRY_BUTTON_LABEL" outlined size="small" @click="students.refetch()" />
        </div>
        <div v-else-if="studentsList.length === 0" class="text-center text-slate-500">
          <p>{{ NO_SUBMISSION_MESSAGE }}</p>
        </div>
        <div v-else class="space-y-2">
          <div v-for="student in studentsList" :key="student.studentUsername" :class="[
            'cursor-pointer rounded-lg border p-3 transition-colors',
            selectedStudent?.studentUsername === student.studentUsername
              ? 'border-blue-500 bg-blue-50'
              : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50',
          ]" @click="selectStudent(student)">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-slate-900">{{ student.studentName }}</p>
                <p class="text-sm text-slate-600">{{ student.studentUsername }}</p>
              </div>
              <Badge :value="student.submissionCount" :severity="student.submissionCount > 0 ? 'info' : 'secondary'" />
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：步骤提交列表 -->
      <div class="w-2/3 overflow-y-auto pl-4">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-slate-900">步骤提交</h3>
          <Button
            label="重新自动批改"
            icon="pi pi-refresh"
            severity="info"
            outlined
            size="small"
            :loading="reAutoGrade.isPending.value"
            @click="handleReAutoGrade"
          />
        </div>
        <div
          v-if="statisticsQuery.isError.value"
          class="mb-4 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700"
        >
          步骤类型统计加载失败，当前仍可直接评分，但步骤详情暂不可用。
        </div>
        <div v-if="!selectedStudent" class="text-center text-slate-500">
          <p>{{ NO_STUDENT_SELECTED_MESSAGE }}</p>
        </div>
        <div v-else-if="students.isLoading" class="text-center text-slate-500">
          <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
          <p class="mt-2">{{ LOADING_STUDENT_MESSAGE }}</p>
        </div>
        <div v-else-if="students.isError.value" class="space-y-3 text-center text-slate-500">
          <p>{{ LOAD_SUBMISSIONS_ERROR_MESSAGE }}</p>
          <Button :label="RETRY_BUTTON_LABEL" outlined size="small" @click="students.refetch()" />
        </div>
        <div v-else-if="selectedStudentSubmissions.length === 0" class="text-center text-slate-500">
          <p>{{ NO_STUDENT_SUBMISSION_MESSAGE }}</p>
        </div>
        <div v-else class="space-y-4">
          <Card v-for="submission in selectedStudentSubmissions" :key="submission.id"
            class="cursor-pointer transition-shadow hover:shadow-md" @click="viewSubmissionDetail(submission)">
            <template #title>
              <div class="flex items-center justify-between">
                <span>步骤 {{ submission.number || '-' }}</span>
                <Tag :value="getSubmissionStatusText(getSubmissionGradeStatus(submission))"
                  :severity="getSubmissionStatusSeverity(getSubmissionGradeStatus(submission))" />
              </div>
            </template>
            <template #subtitle>
              <div class="text-sm text-slate-600">
                <p>{{ SUBMIT_TIME_LABEL }}: {{ dayjs(submission.submissionTime).format('YYYY/MM/DD HH:mm') }}</p>
              </div>
            </template>
            <template #content>
              <div v-if="isSubmissionGraded(submission)"
                class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-slate-600">{{ SCORE_DISPLAY }}: {{ submission.score }}</p>
                  <p v-if="submission.teacherComment" class="mt-1 text-sm text-slate-600">
                    {{ COMMENT_DISPLAY }}: {{ submission.teacherComment }}
                  </p>
                </div>
                <Button :label="REGRADE_BUTTON" outlined size="small" @click.stop="openGradeDialog(submission)" />
              </div>
              <div v-else class="flex justify-end">
                <Button :label="GRADE_BUTTON" outlined size="small" @click.stop="openGradeDialog(submission)" />
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>

    <!-- 批改对话框 -->
    <GradeDialog ref="gradeDialogRef" @success="handleGradeSuccess" />

    <!-- 步骤详情对话框 -->
    <ProcedureDetailDialog ref="detailDialogRef" />
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { ExperimentInfo } from '@/core/api/generated'
import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'
import { useQueryStudentSubmissions, useStudentList, useQueryStatistics, useReAutoGrade } from '@/features/teacher/class-experiment/hooks'
import type { StudentSummary } from '@/features/teacher/class-experiment/hooks'
import dayjs from 'dayjs'
import { getSubmissionGradeStatus, getSubmissionStatusText, getSubmissionStatusSeverity } from '@/features/teacher/class-experiment/utils'
import {
  SUBMISSION_STATUS,
  LOADING_MESSAGE,
  NO_SUBMISSION_MESSAGE,
  NO_STUDENT_SELECTED_MESSAGE,
  LOADING_STUDENT_MESSAGE,
  NO_STUDENT_SUBMISSION_MESSAGE,
  SUBMIT_TIME_LABEL,
  SCORE_DISPLAY,
  COMMENT_DISPLAY,
  REGRADE_BUTTON,
  GRADE_BUTTON,
  LOAD_SUBMISSIONS_ERROR_MESSAGE,
  RETRY_BUTTON_LABEL,
} from '@/features/teacher/class-experiment/constants'
import ProcedureDetailDialog from '@/features/teacher/class-experiment/components/procedures/ProcedureDetailDialog.vue'
import GradeDialog from './GradeDialog.vue'

// ==================== 对话框状态 ====================
const visible = ref(false)
const classExperiment = ref<ExperimentInfo>()
const classExperimentId = ref<number>()

interface OpenOptions {
  classExperiment: ExperimentInfo
}

function open(options: OpenOptions) {
  classExperiment.value = options.classExperiment
  classExperimentId.value = options.classExperiment.classExperimentId
  visible.value = true
}

defineExpose({ open })

// ==================== 数据查询 ====================
const courseId = computed(() => classExperiment.value?.courseId)
const experimentId = computed(() => classExperiment.value?.experimentId ? Number(classExperiment.value.experimentId) : undefined)
const students = useQueryStudentSubmissions(classExperimentId)
const statisticsQuery = useQueryStatistics(classExperimentId)
const reAutoGrade = useReAutoGrade()
const gradeDialogRef = ref<InstanceType<typeof GradeDialog>>()
const detailDialogRef = ref<InstanceType<typeof ProcedureDetailDialog>>()

const procedureTypeMap = computed(() => {
  const map = new Map<number, number>()
  const procedures = statisticsQuery.data.value?.procedureStatistics || []
  for (const procedure of procedures) {
    if (procedure.id !== undefined && procedure.type !== undefined) {
      map.set(procedure.id, procedure.type)
    }
  }
  return map
})

// ==================== 学生列表（从提交记录中提取） ====================
const studentsList = useStudentList(students.data)

// ==================== 选中的学生 ====================
const selectedStudent = ref<StudentSummary>()

const selectStudent = (student: StudentSummary) => {
  selectedStudent.value = student
}

// ==================== 选中学生的提交记录 ====================
const selectedStudentSubmissions = computed<StudentProcedureSubmissionResponse[]>(() => {
  if (!selectedStudent.value) return []
  const submissions = students.data.value || []
  return submissions.filter((s: StudentProcedureSubmissionResponse) => s.studentUsername === selectedStudent.value?.studentUsername)
})

const isSubmissionGraded = (submission: StudentProcedureSubmissionResponse) => {
  const status = getSubmissionGradeStatus(submission)
  return status !== undefined && status !== SUBMISSION_STATUS.NOT_GRADED
}

function getProcedureTypeUnavailableReason(): string {
  if (statisticsQuery.isLoading.value) {
    return '步骤类型统计仍在加载，当前无法展示详情；你仍可直接保存评分。'
  }

  if (statisticsQuery.isError.value) {
    return '步骤类型统计加载失败，当前无法展示详情；你仍可直接保存评分。'
  }

  return '未找到对应的步骤类型信息，当前无法展示详情；你仍可直接保存评分。'
}

function resolveProcedureType(procedureId?: number) {
  if (!procedureId) {
    return {
      type: undefined,
      detailUnavailableReason: '缺少步骤 ID，当前无法展示详情；你仍可直接保存评分。',
    }
  }

  return {
    type: procedureTypeMap.value.get(procedureId),
    detailUnavailableReason: getProcedureTypeUnavailableReason(),
  }
}

// ==================== 批改对话框 ====================
const openGradeDialog = (submission: StudentProcedureSubmissionResponse) => {
  if (!submission.id || !submission.procedureId || !selectedStudent.value || !courseId.value || !experimentId.value) return

  const studentUsername = submission.studentUsername || selectedStudent.value.studentUsername
  if (!studentUsername) return

  const { type: procedureType, detailUnavailableReason } = resolveProcedureType(submission.procedureId)
  const score = getSubmissionGradeStatus(submission) === SUBMISSION_STATUS.NOT_GRADED
    ? null
    : (submission.score ?? null)

  gradeDialogRef.value?.open({
    submissionId: submission.id,
    procedureId: submission.procedureId,
    studentUsername: studentUsername,
    classCode: '',
    courseId: courseId.value,
    experimentId: experimentId.value,
    procedureType,
    detailUnavailableReason,
    score,
    teacherComment: submission.teacherComment ?? null,
  })
}

// ==================== 查看详情 ====================
const viewSubmissionDetail = (submission: StudentProcedureSubmissionResponse) => {
  if (!submission.procedureId || !submission.studentUsername || !courseId.value || !experimentId.value) return

  const { type: procedureType, detailUnavailableReason } = resolveProcedureType(submission.procedureId)

  detailDialogRef.value?.open({
    procedureId: submission.procedureId,
    studentUsername: submission.studentUsername,
    classCode: '',
    courseId: courseId.value,
    experimentId: experimentId.value,
    procedureType,
    unavailableReason: detailUnavailableReason,
  })
}

function handleGradeSuccess() {
  students.refetch()
  statisticsQuery.refetch()
}

function handleReAutoGrade() {
  if (!classExperimentId.value) return
  reAutoGrade.mutate(classExperimentId.value, { onSuccess: handleGradeSuccess })
}

// ==================== 监听对话框关闭，重置选中状态 ====================
watch(visible, (newVal) => {
  if (!newVal) {
    selectedStudent.value = undefined
  }
})
</script>
