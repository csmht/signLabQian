import { computed, onMounted, onUnmounted, ref, watch, type CSSProperties } from 'vue'

export function usePseudoFullscreen() {
  const isPseudoFullscreen = ref(false)
  const previousBodyOverflow = ref<string | null>(null)
  const viewportWidth = ref(0)
  const viewportHeight = ref(0)

  const isPortraitViewport = computed(() => viewportHeight.value > viewportWidth.value)

  const overlayClasses = computed(() => 'fixed inset-0 z-[1000] bg-black')

  const surfaceClasses = computed(() => {
    if (isPortraitViewport.value) {
      return 'absolute left-1/2 top-1/2 flex h-[100vw] w-[100vh] -translate-x-1/2 -translate-y-1/2 rotate-90 transform flex-col bg-black'
    }

    return 'flex h-full w-full flex-col bg-black'
  })

  const surfaceStyle = computed<CSSProperties | undefined>(() => {
    if (!isPortraitViewport.value) return undefined

    return {
      transformOrigin: 'center center',
    }
  })

  function syncViewportSize() {
    if (typeof window === 'undefined') return

    viewportWidth.value = window.innerWidth
    viewportHeight.value = window.innerHeight
  }

  function togglePseudoFullscreen() {
    isPseudoFullscreen.value = !isPseudoFullscreen.value
  }

  function exitPseudoFullscreen() {
    isPseudoFullscreen.value = false
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isPseudoFullscreen.value) return
    exitPseudoFullscreen()
  }

  watch(isPseudoFullscreen, (value) => {
    if (typeof document === 'undefined') return

    if (value) {
      previousBodyOverflow.value = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return
    }

    document.body.style.overflow = previousBodyOverflow.value ?? ''
  })

  onMounted(() => {
    syncViewportSize()
    window.addEventListener('keydown', handleWindowKeydown)
    window.addEventListener('resize', syncViewportSize)
    window.addEventListener('orientationchange', syncViewportSize)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleWindowKeydown)
    window.removeEventListener('resize', syncViewportSize)
    window.removeEventListener('orientationchange', syncViewportSize)

    if (typeof document !== 'undefined') {
      document.body.style.overflow = previousBodyOverflow.value ?? ''
    }
  })

  return {
    isPseudoFullscreen,
    overlayClasses,
    surfaceClasses,
    surfaceStyle,
    togglePseudoFullscreen,
    exitPseudoFullscreen,
  }
}
