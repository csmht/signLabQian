<template>
  <Card>
    <template #content>
      <div class="space-y-3">
        <div class="relative aspect-video bg-black rounded overflow-hidden">
          <video
            v-if="videoUrl"
            ref="videoRef"
            :src="videoUrl"
            controls
            controlsList="nodownload noplaybackrate noremoteplayback"
            disablePictureInPicture
            class="w-full h-full"
            @loadedmetadata="handleVideoLoaded"
            @timeupdate="handleTimeUpdate"
            @seeking="handleSeeking"
            @seeked="handleSeeked"
            @ratechange="handleRateChange"
            @ended="handleEnded"
            @keydown.prevent="handleKeyDown"
            @wheel.prevent
            @contextmenu.prevent
          >
            您的浏览器不支持视频播放
          </video>

          <div v-else class="flex items-center justify-center h-full text-white">
            <span v-if="isLoading">正在加载视频...</span>
            <span v-else>无视频源</span>
          </div>

          <div
            v-if="isLoading && videoUrl"
            class="absolute inset-0 flex items-center justify-center bg-black/60 text-white"
          >
            <span>正在加载视频...</span>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-xs text-gray-500">已观看进度</span>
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
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { toRef, watch } from 'vue'
import { useVideoPlaybackGuard } from '../../hooks'

interface Props {
  videoId: number
  videoUrl: string
  isLoading: boolean
  isCompleted: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  ended: []
}>()

const {
  videoRef,
  progress,
  resetPlaybackState,
  handleVideoLoaded,
  handleTimeUpdate,
  handleSeeking,
  handleSeeked,
  handleKeyDown,
  handleRateChange,
  markPlaybackComplete,
} = useVideoPlaybackGuard(toRef(props, 'isCompleted'), toRef(props, 'videoId'))

watch(
  () => props.videoUrl,
  () => {
    if (videoRef.value) {
      videoRef.value.pause()
      videoRef.value.currentTime = 0
    }

    resetPlaybackState()
  }
)

function handleEnded() {
  markPlaybackComplete()
  emit('ended')
}
</script>
