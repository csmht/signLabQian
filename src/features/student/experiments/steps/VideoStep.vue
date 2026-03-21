<template>
  <div class="space-y-4">
    <!-- 步骤信息 -->
    <Card>
      <template #content>
        <div class="space-y-2">
          <h3 class="text-base font-medium text-gray-900">{{ stepInfo?.remark || '观看实验视频' }}</h3>
          <p class="text-sm text-gray-600">支持回退重看，不允许快进或倍速播放</p>
        </div>
      </template>
    </Card>

    <!-- 视频播放器 -->
    <VideoPlaybackCard
      v-if="videoId"
      :video-id="videoId"
      :video-url="videoUrl"
      :is-loading="isLoadingVideo"
      :is-completed="isCompleted"
      @ended="handleVideoEnded"
    />

    <!-- 完成状态 -->
    <Card v-if="isCompleted">
      <template #content>
        <div class="flex items-center justify-center py-4 text-green-600">
          <i class="pi pi-check-circle text-2xl mr-2" />
          <span class="text-sm font-medium">视频观看完成</span>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useQueryVideoPlayKey } from '@/features/shared/hooks/useQueryVideoPlayKey'
import {
  useMarkVideoViewed,
  useProcedureBasicDetail,
  useQueryCompletedProcedureDetail,
  useQueryProcedureDetail,
  useQueryStudentExperimentDetail,
  useQueryUncompletedProcedureDetail,
} from '../hooks'
import { toast } from '@/core/utils/toast'
import VideoPlaybackCard from './components/VideoPlaybackCard.vue'
import { buildVideoPlayUrl } from '@/features/shared/utils/video'

interface Props {
  stepId: number
  courseId: string
  experimentId: number
  classCode: string
}

const props = defineProps<Props>()

// 获取实验详情（用于步骤基础信息和刷新数据）
const { experimentDetail, query: experimentQuery } = useQueryStudentExperimentDetail(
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

// 视频播放密钥
const videoId = computed(() => stepInfo.value?.videoId)

const { data, isLoading: isLoadingKey } = useQueryVideoPlayKey(videoId)

// 视频播放 URL
const videoUrl = computed(() => {
  if (!data.value || !data.value.playUrl) return ''
  return buildVideoPlayUrl(data.value.playUrl)
})

const isLoadingVideo = computed(() => !videoUrl.value && isLoadingKey.value)

// 标记已观看 hook
const markVideoViewed = useMarkVideoViewed()

/**
 * 视频播放完成，自动标记为已观看
 */
async function handleVideoEnded() {
  if (!props.stepId) {
    toast.warn('步骤信息不完整')
    return
  }

  try {
    // 调用标记已观看 API
    await markVideoViewed.mutateAsync({
      procedureId: props.stepId,
      classCode: props.classCode as NonNullable<typeof props.classCode>,
    })

    toast.success('视频观看完成')

    // 刷新数据
    experimentQuery.refetch()
  } catch (error) {
    console.error('标记视频观看失败:', error)
    toast.error('标记视频观看失败，请重试')
  }
}
</script>
