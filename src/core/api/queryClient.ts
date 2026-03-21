import { QueryClient } from '@tanstack/vue-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
    },
  },
})

/**
 * 登出或切换账号时清理查询缓存，避免同一 SPA 会话短暂复用旧用户数据。
 */
export function clearQueryCache(): void {
  queryClient.clear()
}
