<template>
  <div
    class="min-h-screen bg-gray-50"
    :class="{ 'pb-16': showBottomNav }"
  >
    <!-- 顶部标题栏 -->
    <header class="bg-white shadow-sm sticky top-0 z-10">
      <div class="px-4 py-3 flex items-center gap-3">
        <Button
          v-if="showBackButton"
          icon="pi pi-arrow-left"
          severity="secondary"
          text
          rounded
          size="small"
          @click="handleBack"
          aria-label="返回上一级"
        />
        <h1 class="text-lg font-semibold text-gray-900">{{ title }}</h1>
      </div>
    </header>

    <!-- 内容区域 -->
    <main class="px-4 py-4">
      <slot />
    </main>

    <!-- 底部导航栏 -->
    <nav
      v-if="showBottomNav"
      class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-20"
    >
      <div class="grid grid-cols-2 gap-0">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex flex-col items-center py-2 px-1 text-center"
          :class="isActive(item.path) ? 'text-blue-600' : 'text-gray-500'"
        >
          <i :class="item.icon" class="text-xl mb-1" />
          <span class="text-xs">{{ item.label }}</span>
        </RouterLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { getParentRoute, shouldShowBackButton } from '@/features/student/shared/navigation/routeHierarchy'

interface Props {
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '学生端',
})

const route = useRoute()
const router = useRouter()

const navItems = [
  { path: '/student', icon: 'pi pi-home', label: '首页' },
  { path: '/student/profile', icon: 'pi pi-user', label: '我的' },
]

const activeNavPath = computed(() => {
  const matchedItem = [...navItems]
    .sort((a, b) => b.path.length - a.path.length)
    .find((item) => route.path === item.path || route.path.startsWith(item.path + '/'))

  return matchedItem?.path ?? ''
})

const isActive = (path: string) => {
  return activeNavPath.value === path
}

const showBottomNav = computed(() =>
  navItems.some((item) => item.path === route.path)
)

// 判断是否显示返回按钮
const showBackButton = computed(() => shouldShowBackButton(route.path))

// 返回上一级
const handleBack = () => {
  const params = route.params as Record<string, string>
  const query = route.query as Record<string, string>

  const parentRoute = getParentRoute(route.path, params, query)

  if (parentRoute) {
    router.push(parentRoute)
  } else {
    // 兜底：返回浏览器历史
    router.back()
  }
}
</script>
