import { type Ref, unref, computed } from "vue"
import { getApiResourceVideoPlaykeyByVideoId } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"

/**
 * 根据视频ID获取播放密钥
 */
export function useQueryVideoPlayKey(videoId: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => ["video-play-key", unref(videoId)]),
    queryFn: () => getApiResourceVideoPlaykeyByVideoId({
      client,
      path: {
        videoId: unref(videoId)!,
      },
    }),
    select: (res) => {
      const data = res.data?.data as { key?: string; downloadUrl?: string } | undefined
      return data?.key || data?.downloadUrl || ''
    },
    enabled: computed(() => !!unref(videoId)),
  })
}
