/**
 * 全局 Toast 服务
 * 用于在组件外部（如拦截器）显示消息提示
 */

import type { ToastMessageOptions } from 'primevue/toast'
import type { ToastServiceMethods } from 'primevue/toastservice'

let toastService: ToastServiceMethods | null = null
const pendingMessages: ToastMessageOptions[] = []

/**
 * 初始化全局 Toast 服务
 * 在 main.ts 中调用
 */
export function initToast(service: ToastServiceMethods) {
  toastService = service
  if (pendingMessages.length > 0) {
    pendingMessages.splice(0).forEach((message) => {
      service.add(message)
    })
  }
}

/**
 * 显示消息
 */
export function showToast(options: ToastMessageOptions) {
  if (!toastService) {
    pendingMessages.push(options)
    return
  }
  toastService.add(options)
}

/**
 * 快捷方法
 */
export const toast = {
  success(detail: string, summary: string = '成功') {
    showToast({ severity: 'success', summary, detail, life: 3000 })
  },
  error(detail: string, summary: string = '错误') {
    showToast({ severity: 'error', summary, detail, life: 3000 })
  },
  warn(detail: string, summary: string = '提示') {
    showToast({ severity: 'warn', summary, detail, life: 3000 })
  },
  info(detail: string, summary: string = '信息') {
    showToast({ severity: 'info', summary, detail, life: 3000 })
  },
}
