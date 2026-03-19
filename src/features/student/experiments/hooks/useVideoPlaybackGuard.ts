import { computed, onMounted, onUnmounted, ref, type Ref } from 'vue'
import { VIDEO_CONFIG } from '../constants/config'
import { usePersistedVideoProgress } from './usePersistedVideoProgress'

export function useVideoPlaybackGuard(
  isCompleted: Ref<boolean>,
  videoId: Ref<number | undefined>
) {
  const persistedProgress = usePersistedVideoProgress(videoId)
  const videoRef = ref<HTMLVideoElement | null>(null)
  const progress = ref(isCompleted.value ? 100 : 0)
  const maxWatchedTime = ref(0)
  const lastAllowedTime = ref(0)
  const isCorrectingSeek = ref(false)
  const shouldResumeAfterBlockedSeek = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const isPlaying = ref(false)

  function handleGestureStart(event: Event) {
    event.preventDefault()
  }

  function enforceNormalPlaybackRate() {
    if (!videoRef.value) return

    if (videoRef.value.playbackRate !== 1) {
      videoRef.value.playbackRate = 1
    }

    if (videoRef.value.defaultPlaybackRate !== 1) {
      videoRef.value.defaultPlaybackRate = 1
    }
  }

  function syncProgress(duration: number) {
    progress.value = duration > 0 ? Math.round((maxWatchedTime.value / duration) * 100) : 0
  }

  function syncPlaybackState() {
    if (!videoRef.value) return

    currentTime.value = videoRef.value.currentTime
    duration.value = Number.isFinite(videoRef.value.duration) ? videoRef.value.duration : 0
  }

  function resetPlaybackState() {
    progress.value = isCompleted.value ? 100 : 0
    maxWatchedTime.value = isCompleted.value ? 0 : persistedProgress.read()
    lastAllowedTime.value = 0
    isCorrectingSeek.value = false
    shouldResumeAfterBlockedSeek.value = false
    currentTime.value = 0
    duration.value = 0
    isPlaying.value = false
    enforceNormalPlaybackRate()
  }

  function handleVideoLoaded() {
    if (!videoRef.value) return

    resetPlaybackState()
    syncPlaybackState()
    lastAllowedTime.value = videoRef.value.currentTime

    if (isCompleted.value && Number.isFinite(videoRef.value.duration) && videoRef.value.duration > 0) {
      maxWatchedTime.value = videoRef.value.duration
      persistedProgress.write(videoRef.value.duration)
    } else if (videoRef.value.duration > 0) {
      maxWatchedTime.value = Math.min(maxWatchedTime.value, videoRef.value.duration)
    }

    syncProgress(videoRef.value.duration)
  }

  function handleTimeUpdate() {
    if (!videoRef.value) return

    const video = videoRef.value
    const currentTime = video.currentTime

    enforceNormalPlaybackRate()
    syncPlaybackState()

    if (!video.seeking && currentTime > maxWatchedTime.value) {
      maxWatchedTime.value = currentTime
      persistedProgress.write(currentTime)
    }

    if (!video.seeking) {
      lastAllowedTime.value = currentTime
    }

    syncProgress(video.duration)
  }

  function handleSeeking() {
    if (!videoRef.value) return

    const video = videoRef.value
    const maxAllowedTime = maxWatchedTime.value + VIDEO_CONFIG.SEEK_TOLERANCE

    if (isCompleted.value) {
      lastAllowedTime.value = video.currentTime
      return
    }

    if (isCorrectingSeek.value) {
      return
    }

    if (video.currentTime <= maxAllowedTime) {
      lastAllowedTime.value = video.currentTime
      return
    }

    shouldResumeAfterBlockedSeek.value = !video.paused && !video.ended

    if (shouldResumeAfterBlockedSeek.value) {
      video.pause()
    }

    enforceNormalPlaybackRate()
    isCorrectingSeek.value = true
    video.currentTime = maxWatchedTime.value
  }

  function handleSeeked() {
    if (!videoRef.value || !isCorrectingSeek.value) return

    const video = videoRef.value

    syncPlaybackState()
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

  function handleKeyDown(event: KeyboardEvent) {
    event.preventDefault()
    event.stopPropagation()
    return false
  }

  function handleRateChange() {
    enforceNormalPlaybackRate()
  }

  function handlePlay() {
    isPlaying.value = true
  }

  function handlePause() {
    isPlaying.value = false
    syncPlaybackState()
  }

  async function togglePlayback() {
    if (!videoRef.value) return

    if (videoRef.value.paused) {
      await videoRef.value.play()
      return
    }

    videoRef.value.pause()
  }

  function seekTo(requestedTime: number) {
    if (!videoRef.value || !Number.isFinite(requestedTime)) return

    const video = videoRef.value
    const maxSeekTime = isCompleted.value
      ? duration.value
      : Math.min(maxWatchedTime.value, duration.value || maxWatchedTime.value)
    const clampedTime = Math.max(0, Math.min(requestedTime, maxSeekTime))

    isCorrectingSeek.value = true
    video.currentTime = clampedTime
    currentTime.value = clampedTime
    lastAllowedTime.value = clampedTime
  }

  function markPlaybackComplete() {
    progress.value = 100

    if (videoRef.value?.duration) {
      maxWatchedTime.value = Math.max(maxWatchedTime.value, videoRef.value.duration)
      persistedProgress.write(maxWatchedTime.value)
      syncPlaybackState()
    }
  }

  const allowedSeekTime = computed(() => {
    if (isCompleted.value) {
      return duration.value
    }

    return Math.min(maxWatchedTime.value, duration.value || maxWatchedTime.value)
  })

  onMounted(() => {
    document.addEventListener('gesturestart', handleGestureStart)
  })

  onUnmounted(() => {
    document.removeEventListener('gesturestart', handleGestureStart)
  })

  return {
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
  }
}
