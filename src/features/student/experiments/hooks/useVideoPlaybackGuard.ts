import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { VIDEO_CONFIG } from '../constants/config'

export function useVideoPlaybackGuard(isCompleted: Ref<boolean>) {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const progress = ref(0)
  const maxWatchedTime = ref(0)
  const isCorrectingSeek = ref(false)
  const shouldResumeAfterBlockedSeek = ref(false)

  function handleGestureStart(event: Event) {
    event.preventDefault()
  }

  function resetPlaybackState() {
    progress.value = 0
    maxWatchedTime.value = 0
    isCorrectingSeek.value = false
    shouldResumeAfterBlockedSeek.value = false

    if (videoRef.value) {
      videoRef.value.playbackRate = 1
    }
  }

  function canSeekTo(time: number) {
    return isCompleted.value || time <= maxWatchedTime.value + VIDEO_CONFIG.SEEK_TOLERANCE
  }

  function canUseEnhancedPlayback(time: number) {
    return isCompleted.value || time < maxWatchedTime.value
  }

  function handleVideoLoaded() {
    resetPlaybackState()
  }

  function handleTimeUpdate() {
    if (!videoRef.value) return

    const video = videoRef.value
    const currentTime = video.currentTime
    const duration = video.duration

    if (!canUseEnhancedPlayback(currentTime) && video.playbackRate !== 1) {
      video.playbackRate = 1
    }

    if (!video.seeking && currentTime > maxWatchedTime.value) {
      maxWatchedTime.value = currentTime
    }

    progress.value = duration > 0 ? Math.round((currentTime / duration) * 100) : 0
  }

  function handleSeeking() {
    if (!videoRef.value) return

    const video = videoRef.value

    if (isCorrectingSeek.value) {
      return
    }

    if (canSeekTo(video.currentTime)) {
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

  function handleSeeked() {
    if (!videoRef.value || !isCorrectingSeek.value) return

    const video = videoRef.value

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
    if (!videoRef.value) return

    if (!canUseEnhancedPlayback(videoRef.value.currentTime) && videoRef.value.playbackRate !== 1) {
      videoRef.value.playbackRate = 1
    }
  }

  function markPlaybackComplete() {
    progress.value = 100

    if (videoRef.value?.duration) {
      maxWatchedTime.value = Math.max(maxWatchedTime.value, videoRef.value.duration)
    }
  }

  onMounted(() => {
    document.addEventListener('gesturestart', handleGestureStart)
  })

  onUnmounted(() => {
    document.removeEventListener('gesturestart', handleGestureStart)
  })

  return {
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
  }
}
