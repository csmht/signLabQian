<template>
  <div class="space-y-4">
    <!-- 步骤信息 -->
    <Card>
      <template #content>
        <div class="space-y-2">
          <h3 class="text-base font-medium text-gray-900">{{ stepInfo?.remark || '观看实验视频' }}</h3>
          <p class="text-sm text-gray-600">已观看部分可回退、倍速与快进，未观看部分仅支持 1 倍速顺序播放</p>
        </div>
      </template>
    </Card>

    <!-- 视频播放器 -->
    <Card v-if="stepInfo?.videoId">
      <template #content>
        <div class="aspect-video bg-black rounded overflow-hidden">
          <video
            ref="videoRef"
            :src="videoUrl"
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            class="w-full h-full"
            @loadedmetadata="handleVideoLoaded"
            @timeupdate="handleTimeUpdate"
            @seeking="handleSeeking"
            @seeked="handleSeeked"
            @ratechange="handleRateChange"
            @ended="handleVideoEnded"
            @keydown.prevent="handleKeyDown"
            @wheel.prevent
            @contextmenu.prevent
          >
            您的浏览器不支持视频播放
          </video>
          <div v-if="isLoadingKey" class="flex items-center justify-center h-full text-white">
            <span>正在加载视频...</span>
          </div>
        </div>

        <!-- 播放进度 -->
        <div class="mt-3 flex items-center justify-between">
          <span class="text-xs text-gray-500">播放进度</span>
          <div class="flex items-center gap-2">
            <div class="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                class="h-full bg-blue-500 transition-all duration-300"
                :style="{ width: `${progress}%` }"
              />
            </div>
            <span class="text-xs text-gray-600 w-12 text-right">{{ progress }}%</span>
          </div>
        </div>
      </template>
    </Card>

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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useQueryVideoPlayKey } from '@/features/teacher/video/hooks'
import { useQueryProcedureDetail, useMarkVideoViewed, useQueryStudentExperimentDetail } from '../hooks'
import { VIDEO_CONFIG } from '../constants/config'
import { baseURL } from '@/core/api/config'
import { toast } from '@/core/utils/toast'

interface Props {
  stepId: number
  courseId: string
  experimentId: number
  classCode: string
}

function handleGestureStart(event: Event) {
  event.preventDefault()
}

onMounted(() => {
  // 禁止页面缩放（防止移动端用户通过缩放来拖动进度条）
  document.addEventListener('gesturestart', handleGestureStart)
})

onUnmounted(() => {
  document.removeEventListener('gesturestart', handleGestureStart)
})

const props = defineProps<Props>()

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
const { data: playKey, isLoading: isLoadingKey } = useQueryVideoPlayKey(
  computed(() => stepInfo.value?.videoId)
)

// 视频播放 URL
const videoUrl = computed(() => {
  if (playKey.value) {
    return `${baseURL}${playKey.value}`
  }
  return ''
})

// 视频元素引用
const videoRef = ref<HTMLVideoElement | null>(null)

// 播放进度
const progress = ref(0)

// 已观看的最远位置
const maxWatchedTime = ref(0)

// 标记程序内部触发的回退，避免 seek 事件循环
const isCorrectingSeek = ref(false)

// 记录被拦截快进前是否正在播放
const shouldResumeAfterBlockedSeek = ref(false)

// 是否完成
const isCompleted = computed(() => stepInfo.value?.isCompleted ?? stepInfo.value?.isLocked ?? false)

// 标记已观看 hook
const markVideoViewed = useMarkVideoViewed()

/**
 * 视频元数据加载完成
 */
function handleVideoLoaded() {
  if (!videoRef.value) return

  maxWatchedTime.value = 0
  progress.value = 0
  isCorrectingSeek.value = false
  shouldResumeAfterBlockedSeek.value = false
  videoRef.value.playbackRate = 1
}

/**
 * 更新播放进度
 */
function handleTimeUpdate() {
  if (!videoRef.value) return

  const video = videoRef.value
  const currentTime = video.currentTime
  const duration = video.duration

  // 进入未观看区域时强制恢复为 1x
  if (!canUseEnhancedPlayback(currentTime) && video.playbackRate !== 1) {
    video.playbackRate = 1
  }

  if (!video.seeking && currentTime > maxWatchedTime.value) {
    maxWatchedTime.value = currentTime
  }

  progress.value = duration > 0 ? Math.round((currentTime / duration) * 100) : 0
}

function canSeekTo(time: number) {
  return isCompleted.value || time <= maxWatchedTime.value + VIDEO_CONFIG.SEEK_TOLERANCE
}

function canUseEnhancedPlayback(time: number) {
  return isCompleted.value || time < maxWatchedTime.value
}

/**
 * 允许回退到已观看区域，禁止快进到未观看区域
 */
function handleSeeking() {
  if (!videoRef.value) return

  const video = videoRef.value

  if (isCorrectingSeek.value) {
    return
  }

  const targetTime = video.currentTime
  if (canSeekTo(targetTime)) {
    return
  }

  shouldResumeAfterBlockedSeek.value = !video.paused && !video.ended

  if (shouldResumeAfterBlockedSeek.value) {
    video.pause()
  }

  if (video.playbackRate !== 1) {
    video.playbackRate = 1
  }

  isCorrectingSeek.value = true
  video.currentTime = maxWatchedTime.value
}

/**
 * 内部纠正 seek 后恢复状态
 */
function handleSeeked() {
  if (!videoRef.value) return

  const video = videoRef.value

  if (!isCorrectingSeek.value) {
    return
  }

  isCorrectingSeek.value = false

  if (shouldResumeAfterBlockedSeek.value) {
    shouldResumeAfterBlockedSeek.value = false
    void video.play().catch(() => {
      // 浏览器可能阻止自动恢复播放，这里静默忽略
    })
    return
  }

  shouldResumeAfterBlockedSeek.value = false
}

/**
 * 禁用所有键盘快捷键（静默阻止）
 */
function handleKeyDown(event: KeyboardEvent) {
  // 阻止所有键盘操作：空格、方向键、Home/End、数字键等
  event.preventDefault()
  event.stopPropagation()
  return false
}

/**
 * 防止倍速播放（静默强制执行）
 */
function handleRateChange() {
  if (!videoRef.value) return

  if (!canUseEnhancedPlayback(videoRef.value.currentTime) && videoRef.value.playbackRate !== 1) {
    videoRef.value.playbackRate = 1
  }
}

/**
 * 视频播放完成，自动标记为已观看
 */
async function handleVideoEnded() {
  if (!props.stepId) {
    toast.warn('步骤信息不完整')
    return
  }

  // 更新进度为 100%
  progress.value = 100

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
