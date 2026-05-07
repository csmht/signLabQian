import { useBreakpoints } from '@vueuse/core'
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { MENU_ITEMS } from '@/constants/teacher/menu'

const breakpoints = useBreakpoints({ md: 768, lg: 1024 })

export const isMobile = breakpoints.smaller('md')
export const isTablet = breakpoints.between('md', 'lg')
export const isDesktop = breakpoints.greaterOrEqual('lg')

export interface TabInfo {
  key: string
  title: string
  path: string
  closable: boolean
}

const SIDEBAR_PATHS = new Set<string>()

function initSidebarPaths() {
  MENU_ITEMS.forEach((item) => {
    SIDEBAR_PATHS.add(item.path)
    SIDEBAR_PATHS.add(item.path.replace(/\/$/, ''))
    if (item.children) item.children.forEach((child) => SIDEBAR_PATHS.add(child.path))
  })
}
initSidebarPaths()

function isSidebarPath(path: string): boolean {
  if (SIDEBAR_PATHS.has(path)) return true
  const pathWithoutQuery = path.split('?')[0] ?? path
  return SIDEBAR_PATHS.has(pathWithoutQuery)
}

const MAX_TABS = 5

function removeOldestTab(tabs: TabInfo[]) {
  const oldestIndex = tabs.findIndex((t) => t.closable)
  if (oldestIndex !== -1) tabs.splice(oldestIndex, 1)
}

function getTabKey(fullPath: string): string {
  const [path, search] = fullPath.split('?')
  if (!search) return fullPath
  const params = new URLSearchParams(search)
  params.delete('activeTab')
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path!
}

let globalInstance: ReturnType<typeof useTabManager> | null = null

export function useTabManager() {
  const router = useRouter()
  const route = useRoute()
  const tabs = ref<TabInfo[]>([])
  const activeTab = ref('')

  const loadTabs = () => {
    const saved = localStorage.getItem('teacher-tabs')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        const savedTabs = parsed.tabs || []
        const hasUnclosableTabs = savedTabs.some((tab: TabInfo) => !tab.closable)
        if (hasUnclosableTabs) { localStorage.removeItem('teacher-tabs'); initMainTabs(); return }
        tabs.value = savedTabs.map((tab: TabInfo) => ({ ...tab, key: getTabKey(tab.key), path: tab.path, closable: true }))
        activeTab.value = parsed.activeTab ? getTabKey(parsed.activeTab) : ''
      } catch { initMainTabs() }
    } else { initMainTabs() }
  }

  const saveTabs = () => {
    localStorage.setItem('teacher-tabs', JSON.stringify({ tabs: tabs.value, activeTab: activeTab.value }))
  }

  watch([tabs, activeTab], () => saveTabs(), { deep: true })

  const initMainTabs = () => { tabs.value = []; activeTab.value = ''; saveTabs() }

  const openTab = (title: string, closable: boolean, path?: string) => {
    const currentPath = path || router.currentRoute.value.fullPath
    const key = getTabKey(currentPath)
    const existingTab = tabs.value.find((tab) => tab.key === key)
    if (existingTab) { existingTab.path = currentPath; switchTab(key); return }
    if (tabs.value.length >= MAX_TABS) removeOldestTab(tabs.value)
    tabs.value.push({ key, title, path: currentPath, closable })
    switchTab(key)
  }

  const closeTab = (key: string) => {
    const index = tabs.value.findIndex((tab) => tab.key === key)
    if (index === -1) return
    const tab = tabs.value[index]
    if (tab && !tab.closable) return
    tabs.value.splice(index, 1)
    if (activeTab.value === key) {
      if (tabs.value.length > 0) {
        const newIndex = index >= tabs.value.length ? tabs.value.length - 1 : index
        const nextTab = tabs.value[newIndex]
        if (nextTab) switchTab(nextTab.key)
      } else { activeTab.value = ''; router.push('/teacher/overview/') }
    }
  }

  const switchTab = (key: string) => {
    const tab = tabs.value.find((t) => t.key === key)
    if (!tab) return
    activeTab.value = key
    if (router.currentRoute.value.fullPath !== tab.path) router.push(tab.path)
  }

  const updateTabTitle = (newTitle: string, key?: string) => {
    const targetKey = key || activeTab.value
    const tab = tabs.value.find((t) => t.key === targetKey)
    if (tab) tab.title = newTitle
  }

  const updateTabKeyAndTitle = (oldKey: string, newKey: string, newTitle: string) => {
    const index = tabs.value.findIndex((t) => t.key === oldKey)
    if (index !== -1) {
      const oldTab = tabs.value[index]
      if (oldTab) {
        tabs.value[index] = { key: newKey, path: newKey, title: newTitle, closable: oldTab.closable }
        if (activeTab.value === oldKey) activeTab.value = newKey
      }
    }
  }

  const generateTabKey = (path: string, query: Record<string, string>) => {
    const queryString = new URLSearchParams(query).toString()
    return queryString ? `${path}?${queryString}` : path
  }

  loadTabs()

  watch(() => route.fullPath, (newPath) => {
    const tabKey = getTabKey(newPath)
    const existingTab = tabs.value.find((tab) => tab.key === tabKey)
    if (existingTab) { existingTab.path = newPath; if (activeTab.value !== tabKey) activeTab.value = tabKey; return }
    if (isSidebarPath(newPath)) { activeTab.value = ''; return }
    let title = '页面'
    const tabbarName = route.query.tabbarName as string
    if (tabbarName) title = tabbarName
    if (tabs.value.length >= MAX_TABS) removeOldestTab(tabs.value)
    tabs.value.push({ key: tabKey, title, path: newPath, closable: true })
    activeTab.value = tabKey
  }, { immediate: true })

  return { tabs, activeTab, openTab, closeTab, switchTab, initMainTabs, updateTabTitle, updateTabKeyAndTitle, generateTabKey }
}

export function useGlobalTabManager() {
  if (!globalInstance) globalInstance = useTabManager()
  return globalInstance
}
