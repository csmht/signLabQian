<template>
  <Dialog
    v-model:visible="dialogVisible"
    :header="dialogTitle"
    modal
    :draggable="false"
    :style="{ width: '72rem', maxWidth: '96vw' }"
    :content-style="{ overflow: 'hidden', maxHeight: '75vh', display: 'flex', flexDirection: 'column' }"
  >
    <div class="flex min-h-0 gap-4">
      <!-- 左侧：筛选条件 -->
      <aside class="flex w-64 shrink-0 flex-col rounded-xl border border-slate-200 bg-slate-50/80">
        <!-- 固定顶部：标题 + 重置 -->
        <div class="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <p class="text-sm font-semibold text-slate-900">筛选条件</p>
          <Button
            label="重置"
            severity="secondary"
            text
            size="small"
            @click="resetFilters"
          />
        </div>
        <!-- 可滚动标签区 -->
        <div class="space-y-4 overflow-y-auto p-4">
          <p class="text-xs leading-5 text-slate-500">
            按题型和标签快速缩小范围，右侧直接预览题干和选项内容。
          </p>

          <div class="space-y-2">
            <label class="text-sm font-medium text-slate-700">题型</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="option in topicTypeOptions"
                :key="option.value"
                type="button"
                :class="getFilterChipClass(selectedTypeIds.includes(option.value))"
                @click="toggleTypeFilter(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-slate-700">学科标签</label>
            <InputText v-model="subjectTagSearch" placeholder="搜索学科标签" class="w-full" size="small" />
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="tag in filteredSubjectTags"
                  :key="tag.value"
                  type="button"
                  :class="getFilterChipClass(selectedSubjectTagIds.includes(tag.value))"
                  @click="toggleSubjectTagFilter(tag.value)"
                >
                  {{ tag.label }}
                </button>
                <span v-if="filteredSubjectTags.length === 0" class="text-xs text-slate-400">暂无匹配标签</span>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-slate-700">难度标签</label>
            <InputText v-model="difficultyTagSearch" placeholder="搜索难度标签" class="w-full" size="small" />
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="tag in filteredDifficultyTags"
                  :key="tag.value"
                  type="button"
                  :class="getFilterChipClass(selectedDifficultyTagIds.includes(tag.value))"
                  @click="toggleDifficultyTagFilter(tag.value)"
                >
                  {{ tag.label }}
                </button>
                <span v-if="filteredDifficultyTags.length === 0" class="text-xs text-slate-400">暂无匹配标签</span>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-slate-700">自定义标签</label>
            <InputText v-model="customTagSearch" placeholder="搜索自定义标签" class="w-full" size="small" />
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="tag in filteredCustomTags"
                  :key="tag.value"
                  type="button"
                  :class="getFilterChipClass(selectedCustomTagIds.includes(tag.value))"
                  @click="toggleCustomTagFilter(tag.value)"
                >
                  {{ tag.label }}
                </button>
                <span v-if="filteredCustomTags.length === 0" class="text-xs text-slate-400">暂无匹配标签</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧：题目列表 -->
      <section class="flex min-w-0 flex-1 flex-col">
        <div class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <!-- 固定顶部：搜索栏 -->
          <div class="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
            <InputText
              v-model="keywordInput"
              class="flex-1"
              placeholder="搜索题目内容"
              @keyup.enter="applyKeywordSearch"
            />
            <Button
              label="搜索"
              severity="secondary"
              outlined
              size="small"
              @click="applyKeywordSearch"
            />
            <Button
              label="清空"
              text
              severity="secondary"
              size="small"
              @click="clearKeywordSearch"
            />
          </div>

          <!-- 固定顶部：统计 + 翻页 + 批量操作 -->
          <div class="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
            <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>筛出 {{ totalCount }} 题</span>
              <span class="text-slate-300">|</span>
              <span>已选 {{ draftSelectedTopics.length }} 题</span>
            </div>
            <div class="flex items-center gap-1">
              <Button
                label="上一页"
                severity="secondary"
                outlined
                size="small"
                :disabled="currentPage <= 1"
                @click="goToPreviousPage"
              />
              <span class="text-xs text-slate-500">{{ currentPage }} / {{ totalPages }}</span>
              <Button
                label="下一页"
                severity="secondary"
                outlined
                size="small"
                :disabled="currentPage >= totalPages"
                @click="goToNextPage"
              />
              <span class="mx-1 text-slate-200">|</span>
              <Button
                :label="isCurrentPageAllSelected ? '取消本页' : '全选本页'"
                severity="secondary"
                text
                size="small"
                @click="toggleCurrentPageSelection"
              />
              <Button
                v-if="draftSelectedTopics.length > 0"
                label="清空已选"
                severity="danger"
                text
                size="small"
                @click="draftSelectedTopics = []"
              />
            </div>
          </div>

          <!-- 可滚动题目列表 -->
          <div class="overflow-y-auto">
            <div v-if="isLoading" class="flex min-h-[24rem] items-center justify-center text-sm text-slate-500">
              题目加载中...
            </div>

            <div
              v-else-if="displayedTopicList.length === 0"
              class="flex min-h-[24rem] flex-col items-center justify-center gap-2 px-6 text-center"
            >
              <p class="text-sm font-medium text-slate-700">没有找到符合条件的题目</p>
              <p class="text-xs leading-5 text-slate-500">调整关键词或标签筛选后再试。</p>
            </div>

            <div v-else>
              <div
                v-for="topic in displayedTopicList"
                :key="topic.id"
                class="border-b border-slate-100 last:border-b-0"
              >
                <div
                  class="cursor-pointer px-4 py-4 transition-colors hover:bg-slate-50"
                  :class="isTopicSelected(topic.id) ? 'bg-sky-50/70' : ''"
                  role="button"
                  tabindex="0"
                  @click="toggleTopicSelection(topic)"
                  @keyup.enter.prevent="toggleTopicSelection(topic)"
                  @keyup.space.prevent="toggleTopicSelection(topic)"
                >
                  <div class="flex items-start gap-3">
                    <Checkbox
                      :model-value="isTopicSelected(topic.id)"
                      binary
                      class="mt-1"
                      @click.stop
                      @update:model-value="toggleTopicSelection(topic)"
                    />

                    <div class="min-w-0 flex-1 space-y-3">
                      <div class="flex flex-wrap items-center gap-2">
                        <Tag :value="getTopicTypeName(topic.type)" :severity="getTopicTypeSeverity(topic.type)" />
                        <span class="text-xs font-medium text-slate-500">ID {{ topic.id }}</span>
                        <Tag
                          v-if="isTopicSelected(topic.id)"
                          value="已选择"
                          severity="success"
                        />
                      </div>

                      <p class="text-sm leading-6 font-medium text-slate-900">
                        {{ topic.content || '暂无题目内容' }}
                      </p>

                      <div
                        v-if="getChoiceItems(topic.choices).length > 0"
                        class="grid gap-2 rounded-lg bg-slate-50 p-3"
                      >
                        <div
                          v-for="choice in getChoiceItems(topic.choices)"
                          :key="`${topic.id}-${choice.label}`"
                          class="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <span class="mt-0.5 inline-flex min-w-6 justify-center rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-600">
                            {{ choice.label }}
                          </span>
                          <span class="leading-6">{{ choice.content }}</span>
                        </div>
                      </div>

                      <div v-if="topic.tags?.length" class="flex flex-wrap gap-2">
                        <Tag
                          v-for="tag in topic.tags"
                          :key="`${topic.id}-${tag.tagId}`"
                          :value="tag.tagName"
                          :severity="getTagSeverity(tag.tagType)"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-between gap-3">
        <span class="text-sm text-slate-500">
          已选 {{ draftSelectedTopics.length }} 道题
        </span>
        <div class="flex items-center gap-2">
          <Button label="取消" outlined @click="closeDialog" />
          <Button :label="confirmLabel" @click="confirmSelection" />
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { TopicDetailResponse } from '@/core/api/generated'
import { TAG_TYPE, getTopicTypeName, getTopicTypeSeverity } from '@/features/teacher/topic/constants'
import { useQueryTags, useQueryTopicPage } from '@/features/teacher/topic/hooks'
import { getTagSeverity } from '@/features/teacher/topic/utils'
import { useDebouncedRef } from '@/core/utils/useDebouncedRef'
import { getChoiceItems } from '@/features/shared/utils/choices'

interface TagOption {
  label: string
  value: number
}

interface Props {
  visible: boolean
  selectedTopics: TopicDetailResponse[]
  dialogTitle?: string
  confirmLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  dialogTitle: '选择题目',
  confirmLabel: '确认选择',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', value: TopicDetailResponse[]): void
}>()

const topicTypeOptions = [
  { label: '单选题', value: 1 },
  { label: '多选题', value: 2 },
  { label: '判断题', value: 3 },
  { label: '填空题', value: 4 },
  { label: '其他', value: 6 },
]

const dialogVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit('update:visible', value),
})

const keywordInput = ref('')
const selectedTypeIds = ref<number[]>([])
const selectedSubjectTagIds = ref<number[]>([])
const selectedDifficultyTagIds = ref<number[]>([])
const selectedCustomTagIds = ref<number[]>([])
const draftSelectedTopics = ref<TopicDetailResponse[]>([])

const { data: tags } = useQueryTags()

const topicPageSize = 10
const topicQuery = useQueryTopicPage({
  current: 1,
  size: topicPageSize,
  keyword: '',
})

const topicList = computed(() => topicQuery.topics.value || [])
const displayedTopicList = computed(() => {
  if (selectedTypeIds.value.length <= 1) return topicList.value
  return topicList.value.filter((topic) => selectedTypeIds.value.includes(topic.type!))
})
const totalCount = computed(() => topicQuery.total.value || 0)
const currentPage = computed(() => topicQuery.current.value || 1)
const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / topicPageSize)))
const isLoading = computed(() => topicQuery.query.isLoading.value || topicQuery.query.isFetching.value)

const subjectTags = computed<TagOption[]>(() => {
  if (!tags.value) return []
  return tags.value
    .filter((tag) => tag.type === TAG_TYPE.SUBJECT && typeof tag.id === 'number')
    .map((tag) => ({ label: tag.tagName || '', value: tag.id! }))
})

const difficultyTags = computed<TagOption[]>(() => {
  if (!tags.value) return []
  return tags.value
    .filter((tag) => tag.type === TAG_TYPE.DIFFICULTY && typeof tag.id === 'number')
    .map((tag) => ({ label: tag.tagName || '', value: tag.id! }))
})

const customTags = computed<TagOption[]>(() => {
  if (!tags.value) return []
  return tags.value
    .filter((tag) => tag.type === TAG_TYPE.CUSTOM && typeof tag.id === 'number')
    .map((tag) => ({ label: tag.tagName || '', value: tag.id! }))
})

const subjectTagSearch = ref('')
const difficultyTagSearch = ref('')
const customTagSearch = ref('')

const debouncedSubjectTagSearch = useDebouncedRef(subjectTagSearch, 300)
const debouncedDifficultyTagSearch = useDebouncedRef(difficultyTagSearch, 300)
const debouncedCustomTagSearch = useDebouncedRef(customTagSearch, 300)

function filterTagsByKeyword(options: TagOption[], keyword: string): TagOption[] {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return options
  return options.filter((opt) => opt.label.toLowerCase().includes(kw))
}

const filteredSubjectTags = computed(() => filterTagsByKeyword(subjectTags.value, debouncedSubjectTagSearch.value))
const filteredDifficultyTags = computed(() => filterTagsByKeyword(difficultyTags.value, debouncedDifficultyTagSearch.value))
const filteredCustomTags = computed(() => filterTagsByKeyword(customTags.value, debouncedCustomTagSearch.value))

const selectedTopicIds = computed(() => {
  return draftSelectedTopics.value
    .map((topic) => topic.id)
    .filter((id): id is number => typeof id === 'number')
})

const selectedTopicIdSet = computed(() => new Set(selectedTopicIds.value))

const currentPageIds = computed(() => {
  return displayedTopicList.value
    .map((topic) => topic.id)
    .filter((id): id is number => typeof id === 'number')
})

const isCurrentPageAllSelected = computed(() => {
  return currentPageIds.value.length > 0
    && currentPageIds.value.every((id) => selectedTopicIdSet.value.has(id))
})

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return

    draftSelectedTopics.value = normalizeSelectedTopics(props.selectedTopics)
    resetFilters()
  },
)

watch(topicList, (topics) => {
  if (topics.length === 0 || draftSelectedTopics.value.length === 0) return

  const selectedById = new Map(
    draftSelectedTopics.value
      .map((topic, index) => [topic.id, index] as const)
      .filter(([id]) => typeof id === 'number'),
  )

  const nextTopics = [...draftSelectedTopics.value]
  let changed = false

  topics.forEach((topic) => {
    if (typeof topic.id !== 'number') return
    const index = selectedById.get(topic.id)
    if (typeof index !== 'number') return

    const current = nextTopics[index]
    if (
      current.content !== topic.content
      || current.choices !== topic.choices
      || current.type !== topic.type
      || current.tags !== topic.tags
    ) {
      nextTopics[index] = topic
      changed = true
    }
  })

  if (changed) {
    draftSelectedTopics.value = normalizeSelectedTopics(nextTopics)
  }
}, { deep: true })

watch(selectedTypeIds, (types) => {
  topicQuery.current.value = 1
  if (types.length === 0 || types.length > 1) {
    topicQuery.type.value = undefined
  } else {
    topicQuery.type.value = types[0]
  }
})

watch([selectedSubjectTagIds, selectedDifficultyTagIds, selectedCustomTagIds], ([subject, difficulty, custom]) => {
  topicQuery.current.value = 1
  topicQuery.subjectTagIds.value = subject.length > 0 ? [...subject] : undefined
  topicQuery.difficultyTagIds.value = difficulty.length > 0 ? [...difficulty] : undefined
  topicQuery.tagIds.value = custom.length > 0 ? [...custom] : undefined
}, { deep: true })

function normalizeSelectedTopics(topics: TopicDetailResponse[]): TopicDetailResponse[] {
  const deduped = new Map<number, TopicDetailResponse>()

  topics.forEach((topic) => {
    if (typeof topic.id !== 'number') return
    deduped.set(topic.id, {
      ...(deduped.get(topic.id) || {}),
      ...topic,
      id: topic.id,
    })
  })

  return Array.from(deduped.values())
}

function resetFilters() {
  keywordInput.value = ''
  subjectTagSearch.value = ''
  difficultyTagSearch.value = ''
  customTagSearch.value = ''
  selectedTypeIds.value = []
  selectedSubjectTagIds.value = []
  selectedDifficultyTagIds.value = []
  selectedCustomTagIds.value = []
  topicQuery.current.value = 1
  topicQuery.keyword.value = ''
  topicQuery.type.value = undefined
  topicQuery.subjectTagIds.value = undefined
  topicQuery.difficultyTagIds.value = undefined
  topicQuery.tagIds.value = undefined
}

function applyKeywordSearch() {
  topicQuery.current.value = 1
  topicQuery.keyword.value = keywordInput.value.trim()
}

function clearKeywordSearch() {
  keywordInput.value = ''
  topicQuery.current.value = 1
  topicQuery.keyword.value = ''
}

function toggleTypeFilter(typeId: number) {
  const next = selectedTypeIds.value.includes(typeId)
    ? selectedTypeIds.value.filter((id) => id !== typeId)
    : [...selectedTypeIds.value, typeId]
  selectedTypeIds.value = next
}

function toggleTagFilter(target: typeof selectedSubjectTagIds | typeof selectedDifficultyTagIds | typeof selectedCustomTagIds, tagId: number) {
  const next = target.value.includes(tagId)
    ? target.value.filter((value) => value !== tagId)
    : [...target.value, tagId]

  target.value = next
}

function toggleSubjectTagFilter(tagId: number) {
  toggleTagFilter(selectedSubjectTagIds, tagId)
}

function toggleDifficultyTagFilter(tagId: number) {
  toggleTagFilter(selectedDifficultyTagIds, tagId)
}

function toggleCustomTagFilter(tagId: number) {
  toggleTagFilter(selectedCustomTagIds, tagId)
}

function isTopicSelected(topicId?: number): boolean {
  return typeof topicId === 'number' && selectedTopicIdSet.value.has(topicId)
}

function toggleTopicSelection(topic: TopicDetailResponse) {
  if (typeof topic.id !== 'number') return

  if (isTopicSelected(topic.id)) {
    draftSelectedTopics.value = draftSelectedTopics.value.filter((item) => item.id !== topic.id)
    return
  }

  draftSelectedTopics.value = normalizeSelectedTopics([
    ...draftSelectedTopics.value,
    topic,
  ])
}

function toggleCurrentPageSelection() {
  if (isCurrentPageAllSelected.value) {
    const currentIds = new Set(currentPageIds.value)
    draftSelectedTopics.value = draftSelectedTopics.value.filter((topic) => !currentIds.has(topic.id!))
    return
  }

  const currentPageTopics = displayedTopicList.value.filter((topic) => typeof topic.id === 'number')
  draftSelectedTopics.value = normalizeSelectedTopics([
    ...draftSelectedTopics.value,
    ...currentPageTopics,
  ])
}

function getFilterChipClass(active: boolean) {
  return active
    ? 'rounded-full border border-sky-500 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 transition-colors'
    : 'rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900'
}

function goToPreviousPage() {
  if (currentPage.value <= 1) return
  topicQuery.current.value = currentPage.value - 1
}

function goToNextPage() {
  if (currentPage.value >= totalPages.value) return
  topicQuery.current.value = currentPage.value + 1
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmSelection() {
  emit('confirm', normalizeSelectedTopics(draftSelectedTopics.value))
  dialogVisible.value = false
}
</script>
