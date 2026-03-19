import { computed, type Ref } from 'vue'

const VIDEO_PROGRESS_STORAGE_KEY = 'student-video-max-watched'

export function usePersistedVideoProgress(videoId: Ref<number | undefined>) {
  const storageKey = computed(() => {
    if (!videoId.value) return ''
    return `${VIDEO_PROGRESS_STORAGE_KEY}:${videoId.value}`
  })

  function read() {
    if (typeof window === 'undefined' || !storageKey.value) return 0

    const rawValue = window.localStorage.getItem(storageKey.value)
    const parsedValue = Number(rawValue)

    return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 0
  }

  function write(value: number) {
    if (typeof window === 'undefined' || !storageKey.value) return
    if (!Number.isFinite(value) || value < 0) return

    window.localStorage.setItem(storageKey.value, String(value))
  }

  return {
    read,
    write,
  }
}
