<template>
  <div v-if="studentSubmissions.isLoading.value" class="flex justify-center p-8 text-slate-500">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
  </div>
  <div v-else-if="studentsList.length === 0" class="text-center p-8 text-slate-500">
    <p>暂无学生数据</p>
  </div>
  <Accordion v-else multiple class="w-full">
    <AccordionPanel
      v-for="student in studentsList"
      :key="student.studentUsername"
      :value="student.studentUsername"
    >
      <AccordionHeader>
        <div class="flex w-full items-center justify-between">
          <div class="flex flex-col">
            <span class="font-medium text-slate-900">{{ student.studentName }}</span>
            <span class="text-sm text-slate-600">{{ student.studentUsername }}</span>
          </div>
          <div class="flex items-center gap-2">
            <Badge
              :value="student.submissionCount"
              :severity="student.submissionCount > 0 ? 'info' : 'secondary'"
            />
            <Tag
              v-if="getStudentCompletion(student.studentUsername)?.totalScore !== undefined"
              :value="`得分：${getStudentCompletion(student.studentUsername)?.totalScore}`"
              severity="success"
              size="small"
            />
            <span v-if="getStudentCompletion(student.studentUsername)" class="text-xs text-slate-500">
              进度：{{ getStudentCompletion(student.studentUsername)?.progress ?? '0%' }}
            </span>
          </div>
        </div>
      </AccordionHeader>
      <AccordionContent>
        <div v-if="studentSubmissions.isLoading.value" class="flex justify-center p-4">
          <ProgressSpinner style="width: 40px; height: 40px" strokeWidth="4" />
        </div>
        <div v-else-if="getStudentSubmissionsData(student.studentUsername).length === 0" class="text-center p-4 text-slate-500">
          <p>暂无提交数据</p>
        </div>
        <div v-else class="space-y-2">
          <Card
            v-for="submission in getStudentSubmissionsData(student.studentUsername)"
            :key="submission.id"
            class="cursor-pointer transition-shadow hover:shadow-md"
            @click="handleViewDetail(submission)"
          >
            <template #title>
              <div class="flex items-center justify-between">
                <span class="truncate">{{ submission.submissionType || DEFAULT_SUBMISSION_TITLE }}</span>
                <Tag
                  :value="getSubmissionStatusText(submission.submissionStatus)"
                  :severity="getSubmissionStatusSeverity(submission.submissionStatus)"
                  class="ml-2 flex-shrink-0"
                />
              </div>
            </template>
            <template #subtitle>
              <div class="text-sm text-slate-600">
                <p>{{ SUBMIT_TIME_LABEL }}: {{ formatDateTime(submission.submissionTime) }}</p>
              </div>
            </template>
            <template #content>
              <div
                v-if="submission.submissionStatus === SUBMISSION_STATUS.GRADED"
                class="flex items-center justify-between"
              >
                <div>
                  <p class="text-sm text-slate-600">{{ SCORE_DISPLAY }}: {{ submission.score }}</p>
                  <p v-if="'teacherComment' in submission && submission.teacherComment" class="mt-1 text-sm text-slate-600">
                    {{ COMMENT_DISPLAY }}: {{ submission.teacherComment }}
                  </p>
                </div>
                <Button
                  :label="REGRADE_BUTTON"
                  outlined
                  size="small"
                  @click.stop="handleOpenGrade(submission)"
                />
              </div>
              <div v-else class="flex justify-end">
                <Button
                  :label="GRADE_BUTTON"
                  outlined
                  size="small"
                  @click.stop="handleOpenGrade(submission)"
                />
              </div>
            </template>
          </Card>
        </div>
      </AccordionContent>
    </AccordionPanel>
  </Accordion>

  <!-- 批改对话框 -->
  <GradeDialog ref="gradeDialogRef" @success="studentSubmissions.refetch" />

  <!-- 步骤详情对话框 -->
  <ProcedureDetailDialog ref="detailDialogRef" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from 'primevue/card'
import Badge from 'primevue/badge'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import Accordion from 'primevue/accordion'
import AccordionPanel from 'primevue/accordionpanel'
import AccordionHeader from 'primevue/accordionheader'
import AccordionContent from 'primevue/accordioncontent'
import { formatDateTime } from '@/features/shared/utils/formatters'
import type { ProcedureSubmissionResponse } from '@/core/api/generated'
import { useQueryStudentSubmissions } from '@/features/teacher/class-experiment/hooks'
import { getSubmissionStatusText, getSubmissionStatusSeverity } from '@/features/teacher/class-experiment/utils/submission'
import { SUBMISSION_STATUS } from '@/features/teacher/class-experiment/constants/submission'
import {
  DEFAULT_SUBMISSION_TITLE,
  SUBMIT_TIME_LABEL,
  SCORE_DISPLAY,
  COMMENT_DISPLAY,
  REGRADE_BUTTON,
  GRADE_BUTTON,
} from '@/features/teacher/class-experiment/constants/messages'
import GradeDialog from './GradeDialog.vue'
import ProcedureDetailDialog from './ProcedureDetailDialog.vue'
import { useQueryStatistics } from '../hooks/useQueryStatistics'

interface Props {
  classCode: string
  courseId?: string
  experimentId?: number
  enable: boolean
}

const props = defineProps<Props>()

// 查询统计数据
const statisticsQuery = useQueryStatistics(
  computed(() => props.classCode),
  computed(() => props.experimentId),
  { enable: computed(() => props.enable) }
)

const statisticsData = computed(() => statisticsQuery.data.value)

// 学生列表 - 从统计数据获取
const studentsList = computed(() => {
  const completions = statisticsData.value?.studentCompletions || []
  return completions.map((s) => ({
    studentUsername: s.studentUsername || '',
    studentName: s.studentName || s.studentUsername || '',
    submissionCount: s.completedCount || 0,
  }))
})

// 查询学生提交 - 使用 bulk 查询
const studentSubmissions = useQueryStudentSubmissions(computed(() => props.courseId), {
  enable: computed(() => props.enable && !!props.courseId),
  experimentId: computed(() => props.experimentId),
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
  return submissions.filter((s: ProcedureSubmissionResponse) => s.studentUsername === studentUsername)
}

// 批改对话框和详情对话框
const gradeDialogRef = ref<InstanceType<typeof GradeDialog>>()
const detailDialogRef = ref<InstanceType<typeof ProcedureDetailDialog>>()

const handleOpenGrade = (submission: ProcedureSubmissionResponse) => {
  if (!submission.studentUsername || !props.classCode || !props.courseId || !props.experimentId) return

  const procedureType = submission.submissionType === '观看视频' ? 1 : submission.submissionType === '数据收集' ? 2 : 3

  gradeDialogRef.value?.open({
    procedureId: submission.id!,
    studentUsername: submission.studentUsername,
    classCode: props.classCode,
    courseId: props.courseId,
    experimentId: props.experimentId,
    procedureType,
    score: submission.score ?? null,
    teacherComment: 'teacherComment' in submission ? submission.teacherComment ?? null : null,
  })
}

const handleViewDetail = (submission: ProcedureSubmissionResponse) => {
  if (!submission.id || !submission.studentUsername || !props.classCode || !props.courseId || !props.experimentId) return

  const procedureType = submission.submissionType === '视频观看' ? 1 : submission.submissionType === '数据收集' ? 2 : 3

  detailDialogRef.value?.open({
    procedureId: submission.id,
    studentUsername: submission.studentUsername,
    classCode: props.classCode,
    courseId: props.courseId,
    experimentId: props.experimentId,
    procedureType,
  })
}
</script>
