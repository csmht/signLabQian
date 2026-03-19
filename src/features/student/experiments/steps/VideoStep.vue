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
import { useQueryVideoPlayKey } from '@/features/teacher/video/hooks'
import { useQueryProcedureDetail, useMarkVideoViewed, useQueryStudentExperimentDetail } from '../hooks'
import { buildVideoPlayUrl } from '@/features/shared/utils'
import { toast } from '@/core/utils/toast'
import type { VideoDetail1, VideoDetail2 } from '@/core/api/generated'
import VideoPlaybackCard from './components/VideoPlaybackCard.vue'

interface Props {
  stepId: number
  courseId: string
  experimentId: number
  classCode: string
}

const props = defineProps<Props>()

function getInlinePlayKey(videoDetail?: VideoDetail1 | VideoDetail2) {
  return videoDetail && 'playKey' in videoDetail ? videoDetail.playKey : undefined
}

function getVideoId(videoDetail?: VideoDetail1 | VideoDetail2) {
  return videoDetail?.id
}

// 获取步骤详情（从实验详情的步骤列表中查找）
const { procedureDetail: stepInfo } = useQueryProcedureDetail(
  computed(() => props.stepId),
  {
    courseId: computed(() => props.courseId),
    experimentId: computed(() => props.experimentId),
    classCode: computed(() => props.classCode),
  }
)

// 获取实验详情（用于刷新数据）
const { query: experimentQuery } = useQueryStudentExperimentDetail(
  computed(() => props.experimentId),
  computed(() => props.classCode)
)

// 视频播放密钥
const videoId = computed(() => stepInfo.value?.videoId || getVideoId(stepInfo.value?.videoDetail))

const { data: playKey, isLoading: isLoadingKey } = useQueryVideoPlayKey(videoId)

// 视频播放 URL
const videoUrl = computed(() => {
  return buildVideoPlayUrl(getInlinePlayKey(stepInfo.value?.videoDetail) || playKey.value)
})

// 是否完成
const isCompleted = computed(() => stepInfo.value?.isCompleted ?? false)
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
