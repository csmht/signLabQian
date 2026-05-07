<template>
  <div class="relative bg-black overflow-hidden" :class="playerContainerClasses" @click="handleSurfaceClick">
    <video
      v-if="videoUrl"
      :ref="videoElementRef"
      :src="videoUrl"
      preload="metadata"
      playsinline
      webkit-playsinline="true"
      disablePictureInPicture
      class="h-full w-full bg-black object-contain"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
      @seeking="onSeeking"
      @seeked="onSeeked"
      @ratechange="onRateChange"
      @play="onPlay"
      @pause="onPause"
      @ended="$emit('ended')"
      @keydown.prevent="onKeyDown"
      @wheel.prevent
      @contextmenu.prevent
    >
      您的浏览器不支持视频播放
    </video>

    <div v-else class="flex h-full items-center justify-center text-white">
      <span v-if="isLoading">正在加载视频...</span>
      <span v-else>无视频源</span>
    </div>

    <div
      v-if="isLoading && videoUrl"
      class="absolute inset-0 z-10 flex items-center justify-center bg-black/60 text-white"
    >
      <span>正在加载视频...</span>
    </div>

    <div
      v-if="videoUrl && isPseudoFullscreen"
      :class="topActionClasses"
    >
      <button
        type="button"
        data-video-control-action
        class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm"
        aria-label="退出全屏"
        @click.stop="$emit('toggle-fullscreen')"
      >
        <i class="pi pi-angle-left" />
      </button>
    </div>

    <div
      v-if="videoUrl"
      :class="controlsOverlayClasses"
    >
      <VideoPlaybackControls
        :has-video="!!videoUrl"
        :is-loading="isLoading"
        :is-playing="isPlaying"
        :current-time="currentTime"
        :duration="duration"
        :allowed-seek-time="allowedSeekTime"
        :is-completed="isCompleted"
        :progress="progress"
        :is-pseudo-fullscreen="isPseudoFullscreen"
        @seek="$emit('seek', $event)"
        @toggle-playback="$emit('toggle-playback')"
        @toggle-fullscreen="$emit('toggle-fullscreen')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, type Ref } from 'vue'
import VideoPlaybackControls from './VideoPlaybackControls.vue'

interface Props {
  videoElementRef: Ref<HTMLVideoElement | null>
  videoUrl: string
  isLoading: boolean
  isCompleted: boolean
  isPlaying: boolean
  currentTime: number
  duration: number
  allowedSeekTime: number
  progress: number
  isPseudoFullscreen: boolean
  onLoadedMetadata: () => void
  onTimeUpdate: () => void
  onSeeking: () => void
  onSeeked: () => void
  onRateChange: () => void
  onPlay: () => void
  onPause: () => void
  onKeyDown: (event: KeyboardEvent) => boolean
}

defineEmits<{
  ended: []
  seek: [time: number]
  'toggle-playback': []
  'toggle-fullscreen': []
}>()

const props = defineProps<Props>()

const areControlsVisible = ref(true)

const playerContainerClasses = computed(() =>
  props.isPseudoFullscreen ? 'h-full w-full' : 'aspect-video rounded'
)

const controlsOverlayClasses = computed(() => [
  'absolute inset-x-0 bottom-0 z-20 transition-opacity duration-200',
  props.isPseudoFullscreen
    ? 'pb-[calc(env(safe-area-inset-bottom)+1rem)]'
    : '',
  areControlsVisible.value ? 'opacity-100' : 'pointer-events-none opacity-0',
])

const topActionClasses = computed(() => [
  'absolute left-0 right-0 top-0 z-20 px-4 pt-[calc(env(safe-area-inset-top)+1rem)] transition-opacity duration-200',
  areControlsVisible.value ? 'opacity-100' : 'pointer-events-none opacity-0',
])

watch(
  () => props.videoUrl,
  () => {
    areControlsVisible.value = true
  }
)

watch(
  () => props.isPlaying,
  (isPlaying) => {
    if (!isPlaying) {
      areControlsVisible.value = true
    }
  }
)

watch(
  () => props.isPseudoFullscreen,
  () => {
    areControlsVisible.value = true
  }
)

function handleSurfaceClick() {
  if (!props.videoUrl) return

  areControlsVisible.value = !areControlsVisible.value
}
</script>
