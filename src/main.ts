import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'

// PrimeVue
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import type { ToastServiceMethods } from 'primevue/toastservice'
import 'primeicons/primeicons.css'

// VXE Table
import VxeUI from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'
import VxeUITable from 'vxe-table'
import 'vxe-table/lib/style.css'

// TanStack Query
import { VueQueryPlugin } from '@tanstack/vue-query'
import { queryClient } from './core/api/queryClient'

// 全局 Toast 服务
import { initToast } from './core/utils/toast'

// API 客户端配置 - 必须在应用启动时导入以设置拦截器
import './core/api/config'

const app = createApp(App)

app.use(router)
app.use(VxeUI)
app.use(VxeUITable)
app.use(VueQueryPlugin, {
  queryClient,
})
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      prefix: 'p',
      darkModeSelector: '.dark-mode',
      cssLayer: false,
    },
  },
})

// 安装 ToastService 插件
app.use(ToastService)

// 安装 ConfirmationService 插件
app.use(ConfirmationService)

const toastService = app.config.globalProperties.$toast as ToastServiceMethods | undefined
if (toastService) {
  initToast(toastService)
}

app.mount('#app')
