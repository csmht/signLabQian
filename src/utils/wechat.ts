let wxConfigured = false

export function initWechatSDK(config: {
  appId: string
  timestamp: number
  nonceStr: string
  signature: string
  jsApiList: string[]
  debug?: boolean
}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!isWechatBrowser()) {
      reject(new Error('不在微信浏览器中'))
      return
    }

    const script = document.createElement('script')
    script.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js'
    script.onload = () => {
      if (window.wx) {
        window.wx.config({
          debug: config.debug ?? false,
          appId: config.appId,
          timestamp: config.timestamp,
          nonceStr: config.nonceStr,
          signature: config.signature,
          jsApiList: config.jsApiList,
        })

        window.wx.ready(() => {
          wxConfigured = true
          console.log('微信 JS-SDK 初始化成功')
          resolve()
        })

        window.wx.error((res: any) => {
          console.error('微信 JS-SDK 初始化失败', res)
          const errMsg = res?.errMsg || '未知错误'
          reject(new Error(`微信 JS-SDK 初始化失败: ${errMsg}`))
        })
      } else {
        reject(new Error('微信 JS-SDK 加载失败'))
      }
    }
    script.onerror = () => {
      reject(new Error('微信 JS-SDK 脚本加载失败'))
    }
    document.head.appendChild(script)
  })
}

export function isWechatBrowser(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /micromessenger/i.test(ua)
}

export function scanQRCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isWechatBrowser()) {
      reject(new Error('不在微信浏览器中'))
      return
    }

    if (!wxConfigured) {
      reject(new Error('微信 JS-SDK 未初始化'))
      return
    }

    if (!window.wx || !window.wx.scanQRCode) {
      reject(new Error('微信扫码接口不可用'))
      return
    }

    window.wx.scanQRCode({
      needResult: 1,
      scanType: ['qrCode', 'barCode'],
      success: (res: any) => {
        resolve(res.resultStr)
      },
      fail: (err: any) => {
        console.error('扫码失败', err)
        const errMsg = err?.errMsg || '未知错误'
        reject(new Error(`扫码失败: ${errMsg}`))
      },
    })
  })
}

export async function fetchWechatConfig(): Promise<{
  appId: string
  timestamp: number
  nonceStr: string
  signature: string
}> {
  try {
    const appId = import.meta.env.VITE_WECHAT_APP_ID || ''
    return {
      appId,
      timestamp: Math.floor(Date.now() / 1000),
      nonceStr: Math.random().toString(36).substring(2),
      signature: '',
    }
  } catch (error) {
    console.error('获取微信配置失败', error)
    throw error
  }
}

export async function setupWechatSDK(options?: { debug?: boolean }): Promise<void> {
  if (!isWechatBrowser()) {
    console.log('不在微信浏览器中，跳过初始化')
    return
  }

  try {
    const config = await fetchWechatConfig()
    await initWechatSDK({
      ...config,
      jsApiList: ['scanQRCode'],
      debug: options?.debug,
    })
  } catch (error) {
    console.error('微信 JS-SDK 自动初始化失败', error)
    throw error
  }
}

declare global {
  interface Window {
    wx?: {
      config: (config: any) => void
      ready: (callback: () => void) => void
      error: (callback: (error: any) => void) => void
      scanQRCode: (config: any) => void
    }
  }
}
