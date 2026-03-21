import { computed, type Ref, unref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getApiResourceVideoPlaykeyByVideoId } from '@/core/api/generated'
import client from '@/core/api/config'

interface VideoPlayKeyResponse {
  playKey: string
  playUrl: string
}

/**
 * 根据视频 ID 获取播放密钥。
 *
 * 这是教师端和学生端都能复用的基础资源查询。
 */
export function useQueryVideoPlayKey(videoId: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => ['video-play-key', unref(videoId)]),
    queryFn: () =>
      getApiResourceVideoPlaykeyByVideoId({
        client,
        path: {
          videoId: unref(videoId)!,
        },
      }),
    select: (response) => response.data?.data as VideoPlayKeyResponse,
    enabled: computed(() => !!unref(videoId)),
  })
}
