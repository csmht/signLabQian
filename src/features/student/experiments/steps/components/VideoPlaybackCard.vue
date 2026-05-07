<template>
  <template v-if="!isPseudoFullscreen">
    <VideoPlaybackSurface v-bind="surfaceProps" @ended="handleEnded" @seek="handleSeek"
      @toggle-playback="handleTogglePlayback" @toggle-fullscreen="fullscreen.togglePseudoFullscreen" />
  </template>

  <Teleport v-else to="body">
    <div :class="overlayClasses">
      <div :class="surfaceClasses" :style="surfaceStyle">
        <VideoPlaybackSurface v-bind="fullscreenSurfaceProps" @ended="handleEnded" @seek="handleSeek"
          @toggle-playback="handleTogglePlayback" @toggle-fullscreen="fullscreen.togglePseudoFullscreen" />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, toRef, watch } from 'vue'
import { usePseudoFullscreen, useVideoPlaybackGuard } from '@/hooks/student/experiments'
import VideoPlaybackSurface from './VideoPlaybackSurface.vue'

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

const fullscreen = usePseudoFullscreen()
const isPseudoFullscreen = fullscreen.isPseudoFullscreen
const overlayClasses = fullscreen.overlayClasses
const surfaceClasses = fullscreen.surfaceClasses
const surfaceStyle = fullscreen.surfaceStyle

const {
  videoRef,
  progress,
  currentTime,
  duration,
  isPlaying,
  allowedSeekTime,
  resetPlaybackState,
  handleVideoLoaded,
  handleTimeUpdate,
  handleSeeking,
  handleSeeked,
  handleKeyDown,
  handleRateChange,
  handlePlay,
  handlePause,
  togglePlayback,
  seekTo,
  markPlaybackComplete,
} = useVideoPlaybackGuard(toRef(props, 'isCompleted'), toRef(props, 'videoId'))

const baseSurfaceProps = computed(() => ({
  videoElementRef: videoRef,
  videoUrl: props.videoUrl,
  isLoading: props.isLoading,
  isCompleted: props.isCompleted,
  isPlaying: isPlaying.value,
  currentTime: currentTime.value,
  duration: duration.value,
  allowedSeekTime: allowedSeekTime.value,
  progress: progress.value,
  onLoadedMetadata: handleVideoLoaded,
  onTimeUpdate: handleTimeUpdate,
  onSeeking: handleSeeking,
  onSeeked: handleSeeked,
  onRateChange: handleRateChange,
  onPlay: handlePlay,
  onPause: handlePause,
  onKeyDown: handleKeyDown,
}))

const surfaceProps = computed(() => ({
  ...baseSurfaceProps.value,
  isPseudoFullscreen: false,
}))

const fullscreenSurfaceProps = computed(() => ({
  ...baseSurfaceProps.value,
  isPseudoFullscreen: true,
}))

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

function handleSeek(time: number) {
  seekTo(time)
}

function handleTogglePlayback() {
  void togglePlayback()
}
</script>
