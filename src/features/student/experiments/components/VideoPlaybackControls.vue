<template>
  <div :class="controlsContainerClasses">
    <div class="flex items-center gap-3">
      <button
        type="button"
        data-video-control-action
        class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm disabled:opacity-50"
        :disabled="isLoading"
        @click.stop="$emit('toggle-playback')"
      >
        <i :class="isPlaying ? 'pi pi-pause' : 'pi pi-play'" />
      </button>

      <div class="min-w-0 flex-1 space-y-2">
        <div class="relative h-2 overflow-hidden rounded-full bg-white/20">
          <div
            class="absolute inset-y-0 left-0 bg-emerald-300/70"
            :style="{ width: `${allowedProgressPercent}%` }"
          />
          <div
            class="absolute inset-y-0 left-0 bg-blue-500"
            :style="{ width: `${playedProgressPercent}%` }"
          />
          <input
            data-video-control-action
            class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="range"
            min="0"
            :max="sliderMax"
            step="0.1"
            :value="currentTime"
            @click.stop
            @pointerdown.stop
            @input="handleSliderInput"
            @change="handleSliderInput"
          />
        </div>

        <div :class="timeRowClasses">
          <span>{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
          <span v-if="isCompleted">已完成，可自由拖动</span>
          <span v-else>最多可拖到 {{ formatTime(allowedSeekTime) }}</span>
        </div>
      </div>

      <button
        type="button"
        data-video-control-action
        class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm disabled:opacity-50"
        :disabled="!hasVideo"
        @click.stop="$emit('toggle-fullscreen')"
      >
        <i :class="isPseudoFullscreen ? 'pi pi-window-minimize' : 'pi pi-window-maximize'" />
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  hasVideo: boolean
  isLoading: boolean
  isPlaying: boolean
  currentTime: number
  duration: number
  allowedSeekTime: number
  isCompleted: boolean
  progress: number
  isPseudoFullscreen: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  seek: [time: number]
  'toggle-playback': []
  'toggle-fullscreen': []
}>()

const sliderMax = computed(() => props.duration || 0)

const allowedProgressPercent = computed(() => {
  if (!props.duration) return 0
  return Math.min(100, Math.max(0, (props.allowedSeekTime / props.duration) * 100))
})

const playedProgressPercent = computed(() => {
  if (!props.duration) return 0
  return Math.min(100, Math.max(0, (props.currentTime / props.duration) * 100))
})

const controlsContainerClasses = computed(() =>
  props.isPseudoFullscreen
    ? 'space-y-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pt-10 text-white'
    : 'space-y-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-3 pt-8 text-white'
)

const timeRowClasses = computed(() =>
  props.isPseudoFullscreen
    ? 'flex items-center justify-between text-xs text-slate-200'
    : 'flex items-center justify-between text-xs text-slate-200'
)

function handleSliderInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('seek', target.valueAsNumber)
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return '00:00'

  const totalSeconds = Math.floor(value)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
</script>
