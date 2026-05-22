import { ref, watch, computed, type Ref, unref } from 'vue'
import { useQuery, useMutation } from '@tanstack/vue-query'
import {
  getApiDownloadVideoByKey,
  getApiDownloadPlayByPlayKey,
  getApiResourceVideoPlaykeyByVideoId,
  postApiAuthSetPassword,
} from '@/core/api/generated'
import type { SetPasswordRequest } from '@/core/api/generated'
import client from '@/core/api/config'
import { sharedKeys } from '@/hooks/keys'

export function useDebouncedRef<T>(source: Ref<T>, delay = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  return debounced
}

export interface GroupByAggregateOptions<TItem, TKey extends string, TAggregate> {
  keySelector: (item: TItem) => TKey | undefined
  seed: (key: TKey, firstItem: TItem) => TAggregate
  aggregator: (current: TAggregate, nextItem: TItem, key: TKey) => TAggregate
  sortComparator?: (a: TAggregate, b: TAggregate) => number
}

export function useGroupByAggregate<
  TItem,
  TKey extends string,
  TAggregate extends Record<string, any>
>(
  items: Ref<TItem[] | undefined>,
  options: GroupByAggregateOptions<TItem, TKey, TAggregate>
): Ref<TAggregate[]> {
  const { keySelector, seed, aggregator, sortComparator } = options

  return computed<TAggregate[]>(() => {
    const records = items.value || []
    const groupMap = new Map<TKey, TAggregate>()

    records.forEach((item) => {
      const key = keySelector(item)
      if (key == null) return

      const existing = groupMap.get(key)
      if (existing) {
        groupMap.set(key, aggregator(existing, item, key))
      } else {
        groupMap.set(key, seed(key, item))
      }
    })

    let result = Array.from(groupMap.values())
    if (sortComparator) {
      result = result.sort(sortComparator)
    }

    return result
  })
}

export function useVideoDownload(key: string | Ref<string>) {
  return useQuery({
    queryKey: sharedKeys.video.download(typeof key === "string" ? key : key.value),
    queryFn: async () => {
      const response = await getApiDownloadVideoByKey({
        path: { key: typeof key === "string" ? key : key.value },
        client,
      });
      return response.data;
    },
    enabled: !!key,
  });
}

export function useVideoPlay(playKey: string | Ref<string>) {
  return useQuery({
    queryKey: sharedKeys.video.play(typeof playKey === "string" ? playKey : playKey.value),
    queryFn: async () => {
      const response = await getApiDownloadPlayByPlayKey({
        path: { playKey: typeof playKey === "string" ? playKey : playKey.value },
        client,
      });
      return response.data;
    },
    enabled: !!playKey,
  });
}

export type ChangePasswordFormData = SetPasswordRequest

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordFormData) =>
      postApiAuthSetPassword({
        body: data,
        client,
      }),
  })
}

interface VideoPlayKeyResponse {
  playKey: string
  playUrl: string
}

export function useQueryVideoPlayKey(videoId: Ref<number | undefined>) {
  return useQuery({
    queryKey: computed(() => sharedKeys.video.playKey(unref(videoId))),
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
