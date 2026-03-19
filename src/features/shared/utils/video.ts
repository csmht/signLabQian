import { baseURL } from '@/core/api/config'

export function buildVideoPlayUrl(playUrl:string): string {

  return `${baseURL}${playUrl}`
}
