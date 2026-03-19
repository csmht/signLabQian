import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { VIDEO_CONFIG } from '../constants/config'

const VIDEO_PROGRESS_STORAGE_KEY = 'student-video-max-watched'

export function useVideoPlaybackGuard(
  isCompleted: Ref<boolean>,
  videoId: Ref<number | undefined>
) {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const progress = ref(isCompleted.value ? 100 : 0)
  const maxWatchedTime = ref(0)
  const lastAllowedTime = ref(0)
  const isCorrectingSeek = ref(false)
  const shouldResumeAfterBlockedSeek = ref(false)

  function getStorageKey() {
    if (!videoId.value) return ''
    return `${VIDEO_PROGRESS_STORAGE_KEY}:${videoId.value}`
  }

  function readStoredMaxWatchedTime() {
    if (typeof window === 'undefined') return 0

    const storageKey = getStorageKey()
    if (!storageKey) return 0

    const rawValue = window.localStorage.getItem(storageKey)
    const parsedValue = Number(rawValue)

    return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 0
  }

  function persistMaxWatchedTime(value: number) {
    if (typeof window === 'undefined') return

    const storageKey = getStorageKey()
    if (!storageKey || !Number.isFinite(value) || value < 0) return

    window.localStorage.setItem(storageKey, String(value))
  }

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

  function resetPlaybackState() {
    progress.value = isCompleted.value ? 100 : 0
    maxWatchedTime.value = isCompleted.value ? 0 : readStoredMaxWatchedTime()
    lastAllowedTime.value = 0
    isCorrectingSeek.value = false
    shouldResumeAfterBlockedSeek.value = false
    enforceNormalPlaybackRate()
  }

  function handleVideoLoaded() {
    if (!videoRef.value) return

    resetPlaybackState()
    lastAllowedTime.value = videoRef.value.currentTime

    if (isCompleted.value && Number.isFinite(videoRef.value.duration) && videoRef.value.duration > 0) {
      maxWatchedTime.value = videoRef.value.duration
      persistMaxWatchedTime(videoRef.value.duration)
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

    if (!video.seeking && currentTime > maxWatchedTime.value) {
      maxWatchedTime.value = currentTime
      persistMaxWatchedTime(currentTime)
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

  function markPlaybackComplete() {
    progress.value = 100

    if (videoRef.value?.duration) {
      maxWatchedTime.value = Math.max(maxWatchedTime.value, videoRef.value.duration)
      persistMaxWatchedTime(maxWatchedTime.value)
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
