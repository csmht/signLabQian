import { clearQueryCache } from './queryClient'
import { UserManager } from '@/core/entity/UserManager'

/**
 * 清理当前认证会话的本地状态。
 *
 * 包含：
 * - token / userInfo
 * - 当前 SPA 会话中的查询缓存
 */
export function clearAuthSession(): void {
  UserManager.clearAuth()
  clearQueryCache()
}
