import { baseURL } from '@/core/api/config'

function isAbsoluteUrl(value: string) {
  return /^https?:\/\//i.test(value)
}

export function buildVideoPlayUrl(playKeyOrUrl?: string | null): string {
  if (!playKeyOrUrl) return ''

  if (isAbsoluteUrl(playKeyOrUrl)) {
    return playKeyOrUrl
  }

  if (playKeyOrUrl.startsWith('/')) {
    return `${baseURL}${playKeyOrUrl}`
  }

  return `${baseURL}/api/download/play/${encodeURIComponent(playKeyOrUrl)}`
}
