<template>
  <div class="space-y-4">
    <div class="flex justify-end">
      <Button
        label="重新自动批改"
        icon="pi pi-refresh"
        severity="info"
        outlined
        size="small"
        :loading="reAutoGrade.isPending.value"
        @click="reAutoGrade.mutate(props.classExperimentId, { onSuccess: handleGradeSuccess })"
      />
    </div>
    <div v-if="isInitialLoading" class="flex justify-center p-8 text-slate-500">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="studentSubmissions.isError.value && studentsList.length === 0"
      class="space-y-3 text-center p-8 text-slate-500">
      <p>{{ LOAD_SUBMISSIONS_ERROR_MESSAGE }}</p>
      <Button :label="RETRY_BUTTON_LABEL" outlined size="small" @click="studentSubmissions.refetch()" />
    </div>
    <div v-else-if="studentsList.length === 0" class="text-center p-8 text-slate-500">
      <p>暂无学生数据</p>
    </div>
    <div v-else class="space-y-4">
    <div v-if="statisticsQuery.isError.value"
      class="rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
      步骤类型与完成统计加载失败，当前仍可查看提交列表并直接评分，但步骤详情和汇总分数可能不可用。
    </div>
    <div v-else-if="statisticsQuery.isLoading.value"
      class="rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
      步骤类型与完成统计仍在加载，当前可先查看提交列表并直接评分，详情与汇总将稍后补齐。
    </div>

    <Accordion multiple class="w-full">
      <AccordionPanel v-for="student in studentsList" :key="student.studentUsername" :value="student.studentUsername">
        <AccordionHeader>
          <div class="flex w-full items-center justify-between">
            <div class="flex flex-col">
              <span class="font-medium text-slate-900">{{ student.studentName }}</span>
              <span class="text-sm text-slate-600">{{ student.studentUsername }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Tag v-if="getStudentCompletion(student.studentUsername)?.totalScore !== undefined"
                :value="`总分：${getStudentCompletion(student.studentUsername)?.totalScore}`" severity="success"
                size="small" />
              <span v-if="getStudentCompletion(student.studentUsername)" class="text-xs text-slate-500">
                进度：{{ getStudentCompletion(student.studentUsername)?.progress }}
              </span>
            </div>
          </div>
        </AccordionHeader>
        <AccordionContent>
          <div v-if="studentSubmissions.isLoading.value" class="flex justify-center p-4">
            <ProgressSpinner style="width: 40px; height: 40px" strokeWidth="4" />
          </div>
          <div v-else-if="studentSubmissions.isError.value" class="space-y-3 text-center p-4 text-slate-500">
            <p>{{ LOAD_SUBMISSIONS_ERROR_MESSAGE }}</p>
            <Button :label="RETRY_BUTTON_LABEL" outlined size="small" @click="studentSubmissions.refetch()" />
          </div>
          <div v-else-if="getStudentSubmissionsData(student.studentUsername).length === 0"
            class="text-center p-4 text-slate-500">
            <p>暂无提交数据</p>
          </div>
          <div v-else class="space-y-2">
            <Card v-for="submission in getStudentSubmissionsData(student.studentUsername)" :key="submission.id"
              class="cursor-pointer transition-shadow hover:shadow-md" @click="handleViewDetail(submission)">
              <template #title>
                <div class="flex items-center justify-between">
                  <span class="truncate">{{ getProcedureRemark(submission.procedureId) }}</span>
                  <div>
                    <Tag :value="getSubmissionStatusText(getSubmissionGradeStatus(submission))"
                      :severity="getSubmissionStatusSeverity(getSubmissionGradeStatus(submission))"
                      class="ml-2 shrink-0 " />
                    <Tag :value="submission.score" class="ml-2 shrink-0" />
                  </div>
                </div>
              </template>
              <template #subtitle>

              </template>
              <template #content>
                <div v-if="isSubmissionGraded(submission)" class="flex items-center justify-between">
                  <div class="text-sm text-slate-600">
                    <p>{{ SUBMIT_TIME_LABEL }}: {{ dayjs(submission.submissionTime).format('YYYY/MM/DD HH:mm') }}</p>
                    <p v-if="'teacherComment' in submission && submission.teacherComment"
                      class="mt-1 text-sm text-slate-600">
                      {{ COMMENT_DISPLAY }}: {{ submission.teacherComment }}
                    </p>
                  </div>
                  <Button :label="REGRADE_BUTTON" outlined size="small" @click.stop="handleOpenGrade(submission)" />
                </div>
                <div v-else class="flex justify-end">
                  <Button :label="GRADE_BUTTON" outlined size="small" @click.stop="handleOpenGrade(submission)" />
                </div>
              </template>
            </Card>
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </div>
  </div>

  <!-- 批改对话框 -->
  <GradeDialog ref="gradeDialogRef" @success="handleGradeSuccess" />

  <!-- 步骤详情对话框 -->
  <ProcedureDetailDialog ref="detailDialogRef" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import type { StudentProcedureSubmissionResponse } from '@/core/api/generated'
import { useQueryStudentSubmissions, useReAutoGrade } from '@/hooks/teacher/class-experiment'
import {
  getSubmissionGradeStatus,
  getTeacherSubmissionStatusText as getSubmissionStatusText,
  getTeacherSubmissionStatusSeverity as getSubmissionStatusSeverity,
} from '@/utils/submission'
import { SUBMISSION_STATUS } from '@/constants/submission'
import {
  DEFAULT_SUBMISSION_TITLE,
  SUBMIT_TIME_LABEL,
  COMMENT_DISPLAY,
  REGRADE_BUTTON,
  GRADE_BUTTON,
  LOAD_SUBMISSIONS_ERROR_MESSAGE,
  RETRY_BUTTON_LABEL,
} from '@/constants/teacher/class-experiment'
import GradeDialog from './GradeDialog.vue'
import ProcedureDetailDialog from '@/features/teacher/class-experiment/components/ProcedureDetailDialog.vue'
import { useQueryStatistics } from '@/hooks/teacher/class-experiment'

interface Props {
  classCode: string
  classExperimentId: number
  courseId?: string
  experimentId?: number
  enable: boolean
}

const props = defineProps<Props>()

// 查询统计数据
const statisticsQuery = useQueryStatistics(
  computed(() => props.classExperimentId),
)

const statisticsData = computed(() => statisticsQuery.data.value)
const isInitialLoading = computed(
  () => studentSubmissions.isLoading.value && studentsList.value.length === 0,
)

// 步骤类型映射（从统计数据获取）
const procedureTypeMap = computed(() => {
  const map = new Map<number, number>()
  const procedures = statisticsData.value?.procedureStatistics || []
  for (const p of procedures) {
    if (p.id !== undefined && p.type !== undefined) {
      map.set(p.id, p.type)
    }
  }
  return map
})
const procedureRemark = computed(() => {
  const map = new Map<number, string>()
  const procedures = statisticsData.value?.procedureStatistics || []
  for (const p of procedures) {
    if (p.id !== undefined && p.remark !== undefined) {
      map.set(p.id, p.remark)
    }
  }
  return map
})
// 获取步骤类型文本
const getProcedureTypeText = (procedureId?: number) => {
  if (!procedureId) return DEFAULT_SUBMISSION_TITLE
  const type = procedureTypeMap.value.get(procedureId)
  switch (type) {
    case 1: return '视频观看'
    case 2: return '数据收集'
    case 3: return '题库答题'
    default: return DEFAULT_SUBMISSION_TITLE
  }
}
function getProcedureRemark(procedureId?: number) {
  if (!procedureId) return DEFAULT_SUBMISSION_TITLE
  const remark = procedureRemark.value.get(procedureId)
  return remark || getProcedureTypeText(procedureId)
}
// 查询学生提交 - 使用 classExperimentId 查询
const reAutoGrade = useReAutoGrade()
const studentSubmissions = useQueryStudentSubmissions(props.classExperimentId)
// 学生列表 - 从提交数据派生，避免被统计接口状态绑死
const studentsList = computed(() => {
  const submissions = studentSubmissions.data.value || []
  const studentMap = new Map<string, { studentUsername: string; studentName: string; submissionCount: number }>()

  for (const submission of submissions) {
    const studentUsername = submission.studentUsername
    if (!studentUsername) {
      continue
    }

    const existing = studentMap.get(studentUsername)
    if (existing) {
      existing.submissionCount += 1
      continue
    }

    studentMap.set(studentUsername, {
      studentUsername,
      studentName: submission.studentName || studentUsername,
      submissionCount: 1,
    })
  }

  return Array.from(studentMap.values())
})

// 根据学号获取学生完成情况
const getStudentCompletion = (studentUsername: string) => {
  if (!statisticsData.value?.studentCompletions) return null
  return statisticsData.value.studentCompletions.find(
    (s) => s.studentUsername === studentUsername
  )
}

// 获取学生提交数据 - 直接从 studentSubmissions 过滤
const getStudentSubmissionsData = (studentUsername: string) => {
  const submissions = studentSubmissions.data.value || []
  return submissions.filter((s: StudentProcedureSubmissionResponse) => s.studentUsername === studentUsername)
}

const isSubmissionGraded = (submission: StudentProcedureSubmissionResponse) => {
  const status = getSubmissionGradeStatus(submission)
  return status !== undefined && status !== SUBMISSION_STATUS.NOT_GRADED
}

// 批改对话框和详情对话框
const gradeDialogRef = ref<InstanceType<typeof GradeDialog>>()
const detailDialogRef = ref<InstanceType<typeof ProcedureDetailDialog>>()

function getProcedureTypeUnavailableReason(): string {
  if (statisticsQuery.isLoading.value) {
    return '步骤类型统计仍在加载，当前无法展示详情；你仍可直接保存评分。'
  }

  if (statisticsQuery.isError.value) {
    return '步骤类型统计加载失败，当前无法展示详情；你仍可直接保存评分。'
  }

  return '未找到对应的步骤类型信息，当前无法展示详情；你仍可直接保存评分。'
}

const resolveProcedureType = (procedureId?: number) => {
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

const handleOpenGrade = (submission: StudentProcedureSubmissionResponse) => {
  if (!submission.id || !submission.procedureId || !submission.studentUsername || !props.classCode || !props.courseId || !props.experimentId) return

  const { type: procedureType, detailUnavailableReason } = resolveProcedureType(submission.procedureId)
  const score = getSubmissionGradeStatus(submission) === SUBMISSION_STATUS.NOT_GRADED
    ? null
    : (submission.score ?? null)

  gradeDialogRef.value?.open({
    submissionId: submission.id,
    procedureId: submission.procedureId,
    studentUsername: submission.studentUsername,
    classCode: props.classCode,
    courseId: props.courseId,
    experimentId: props.experimentId,
    procedureType,
    detailUnavailableReason,
    score,
    teacherComment: submission.teacherComment ?? null,
  })
}

const handleViewDetail = (submission: StudentProcedureSubmissionResponse) => {
  if (!submission.procedureId || !submission.studentUsername || !props.classCode || !props.courseId || !props.experimentId) return

  const { type: procedureType, detailUnavailableReason } = resolveProcedureType(submission.procedureId)

  detailDialogRef.value?.open({
    procedureId: submission.procedureId,
    studentUsername: submission.studentUsername,
    classCode: props.classCode,
    courseId: props.courseId,
    experimentId: props.experimentId,
    procedureType,
    unavailableReason: detailUnavailableReason,
  })
}

function handleGradeSuccess() {
  studentSubmissions.refetch()
  statisticsQuery.refetch()
}
</script>
