<template>
  <div class="space-y-4">
    <!-- 步骤信息 -->
    <Card>
      <template #content>
        <div class="space-y-2">
          <h3 class="text-base font-medium text-gray-900">{{ stepInfo?.remark || '限时答题' }}</h3>
          <p class="text-sm text-gray-600">请在规定时间内完成答题</p>
        </div>
      </template>
    </Card>

    <!-- 限时答题内容 -->
    <Card>
      <template #content>
        <div class="text-center py-8">
          <i class="pi pi-clock text-4xl text-gray-300 mb-3" />
          <p class="text-sm text-gray-500 mb-4">限时答题功能开发中...</p>
          <Button label="开始答题" outlined disabled />
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  useProcedureBasicDetail,
  useQueryCompletedProcedureDetail,
  useQueryProcedureDetail,
  useQueryStudentExperimentDetail,
  useQueryUncompletedProcedureDetail,
} from '@/hooks/student/experiments'

interface Props {
  stepId: number
  courseId: string
  experimentId: number
  classCode: string
}

const props = defineProps<Props>()

const { experimentDetail } = useQueryStudentExperimentDetail(
  computed(() => props.experimentId),
  computed(() => props.classCode)
)

const { basicProcedureDetail, hasBasicDetail, isAccessible, isCompleted } = useProcedureBasicDetail(
  computed(() => props.stepId),
  experimentDetail
)

const completedQuery = useQueryCompletedProcedureDetail({
  courseId: computed(() => props.courseId),
  experimentId: computed(() => props.experimentId),
  procedureId: computed(() => props.stepId),
  enabled: computed(() => hasBasicDetail.value && isAccessible.value && isCompleted.value),
})

const uncompletedQuery = useQueryUncompletedProcedureDetail({
  courseId: computed(() => props.courseId),
  experimentId: computed(() => props.experimentId),
  procedureId: computed(() => props.stepId),
  enabled: computed(() => hasBasicDetail.value && isAccessible.value && !isCompleted.value),
})

const { procedureDetail: stepInfo } = useQueryProcedureDetail(basicProcedureDetail, {
  completedDetail: completedQuery.data,
  uncompletedDetail: uncompletedQuery.data,
  isCompleted,
})
</script>
