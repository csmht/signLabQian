<template>
  <Dialog v-model:visible="visible" header="步骤详情" :modal="true" :style="{ maxWidth: '100vw' }">
    <div v-if="isLoading" class="text-center py-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
      <p class="mt-2">加载中...</p>
    </div>

    <!-- 视频步骤详情 -->
    <VideoProcedureDetail
      v-else-if="procedureType === 1 && videoData"
      :data="videoData"
    />

    <!-- 数据收集步骤详情 -->
    <DataCollectionProcedureDetail
      v-else-if="procedureType === 2 && dataCollectionData"
      :data="dataCollectionData"
    />

    <!-- 题库步骤详情 -->
    <TopicProcedureDetail
      v-else-if="procedureType === 3 && topicData"
      :data="topicData"
    />

    <div v-else class="text-center text-slate-500 py-8">
      <p>暂无详情</p>
    </div>

    <template #footer>
      <Button label="关闭" @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  useQueryStudentVideoProcedureCompleted,
  useQueryStudentDataCollectionProcedureCompleted,
  useQueryStudentTopicProcedureCompleted,
} from '../hooks'
import VideoProcedureDetail from './VideoProcedureDetail.vue'
import DataCollectionProcedureDetail from './DataCollectionProcedureDetail.vue'
import TopicProcedureDetail from './TopicProcedureDetail.vue'

// ==================== 对话框状态 ====================
const visible = ref(false)
const procedureId = ref<number>(0)
const studentUsername = ref<string>('')
const courseId = ref<string>('')
const experimentId = ref<number>(0)
const procedureType = ref<number>(0)

interface OpenParams {
  procedureId: number
  studentUsername: string
  classCode: string
  courseId: string
  experimentId: number
  procedureType: number
}

function open(params: OpenParams) {
  procedureId.value = params.procedureId
  studentUsername.value = params.studentUsername
  courseId.value = params.courseId
  experimentId.value = params.experimentId
  procedureType.value = params.procedureType
  visible.value = true
}

// ==================== 查询步骤详情 ====================
// 视频步骤查询
const videoQuery = useQueryStudentVideoProcedureCompleted(
  computed(() => studentUsername.value),
  computed(() => procedureId.value),
  computed(() => courseId.value),
  computed(() => experimentId.value),
  {
    enable: computed(() => visible.value && procedureType.value === 1),
  }
)

// 数据收集步骤查询
const dataCollectionQuery = useQueryStudentDataCollectionProcedureCompleted(
  computed(() => studentUsername.value),
  computed(() => procedureId.value),
  computed(() => courseId.value),
  computed(() => experimentId.value),
  {
    enable: computed(() => visible.value && procedureType.value === 2),
  }
)

// 题库步骤查询
const topicQuery = useQueryStudentTopicProcedureCompleted(
  computed(() => studentUsername.value),
  computed(() => procedureId.value),
  computed(() => courseId.value),
  computed(() => experimentId.value),
  {
    enable: computed(() => visible.value && procedureType.value === 3),
  }
)

const videoData = computed(() => videoQuery.data.value)
const dataCollectionData = computed(() => dataCollectionQuery.data.value)
const topicData = computed(() => topicQuery.data.value)
const isLoading = computed(() => {
  if (procedureType.value === 1) return videoQuery.isLoading.value
  if (procedureType.value === 2) return dataCollectionQuery.isLoading.value
  if (procedureType.value === 3) return topicQuery.isLoading.value
  return false
})

// ==================== 监听对话框打开，重新获取数据 ====================
watch(visible, (newVal) => {
  if (newVal) {
    if (procedureType.value === 1) videoQuery.refetch()
    if (procedureType.value === 2) dataCollectionQuery.refetch()
    if (procedureType.value === 3) topicQuery.refetch()
  }
})

defineExpose({ open })
</script>
