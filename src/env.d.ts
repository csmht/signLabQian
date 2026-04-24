/// <reference types="vite/client" />
/// <reference types="unplugin-vue-router/client" />

interface ImportMetaEnv {
  readonly VITE_PREFIX_PATH: string
  readonly VITE_PROXY_PREFIX: string
  readonly VITE_BACK_API: string
  readonly VITE_OPENAPI_URL: string
  readonly VITE_PROXY_TARGET: string
  readonly VITE_TOKEN_KEY: string
  readonly VITE_USER_INFO_KEY: string
  readonly VITE_SIGNLAB_FRONT_PATH: string
  readonly BASE_API: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.css' {
  const content: { [className: string]: string }
  export default content
}

declare module '*.scss' {
  const content: { [className: string]: string }
  export default content
}

declare module '*.svg' {
  const content: string
  export default content
}

declare module '*.png' {
  const content: string
  export default content
}

declare module '*.jpg' {
  const content: string
  export default content
}

declare module '*.jpeg' {
  const content: string
  export default content
}
