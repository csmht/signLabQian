<template>
  <div class="space-y-3 border-t border-slate-200 pt-3">
    <div class="flex items-center gap-2">
      <Checkbox v-model="isRandom" binary />
      <label class="text-sm font-medium text-slate-700">随机抽取题目</label>
    </div>

    <!-- 随机模式 -->
    <div v-if="isRandom" class="space-y-3">
      <div>
        <label class="mb-2 block text-sm font-medium text-slate-700">
          题目数量 <span class="text-red-500">*</span>
        </label>
        <InputNumber
          v-model="topicNumber"
          :min="MIN_TOPIC_NUMBER"
          class="w-full"
          placeholder="请输入题目数量"
        />
      </div>

      <!-- 三类标签选择：学科、难度、自定义支持多选 -->
      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            学科标签 
          </label>
          <MultiSelect
            v-model="selectedSubjectTagIds"
            :options="subjectTagOptions"
            option-label="label"
            option-value="value"
            placeholder="请选择学科"
            :loading="isLoadingTags"
            class="w-full"
            display="chip"
            filter
          />
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            难度标签 
          </label>
          <MultiSelect
            v-model="selectedDifficultyTagIds"
            :options="difficultyTagOptions"
            option-label="label"
            option-value="value"
            placeholder="请选择难度"
            :loading="isLoadingTags"
            class="w-full"
            display="chip"
            filter
          />
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            自定义标签 
          </label>
          <MultiSelect
            v-model="selectedCustomTagIds"
            :options="customTagOptions"
            option-label="label"
            option-value="value"
            placeholder="请选择自定义标签"
            :loading="isLoadingTags"
            class="w-full"
            display="chip"
            filter
          />
        </div>
      </div>

      <!-- 题型选择 -->
      <div>
        <label class="mb-2 block text-sm font-medium text-slate-700">
          题目类型 <span class="text-red-500">*</span>
        </label>
        <MultiSelect
          v-model="topicTypes"
          :options="topicTypeOptions"
          option-label="label"
          option-value="value"
          placeholder="请选择题目类型"
          display="chip"
          class="w-full"
        />
      </div>
    </div>

    <!-- 指定题目模式 -->
    <div v-if="!isRandom" class="space-y-3">
      <label class="mb-2 block text-sm font-medium text-slate-700">
        选定题目 <span class="text-red-500">*</span>
      </label>
      <div class="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p class="text-sm font-medium text-slate-900">改为在弹窗中选题</p>
            <p class="mt-1 text-sm leading-6 text-slate-500">
              直接浏览题干、选项和标签后再确认，避免下拉框里只能看题目片段。
            </p>
          </div>
          <Button
            label="选择题目"
            icon="pi pi-list-check"
            severity="secondary"
            outlined
            @click="topicPickerVisible = true"
          />
        </div>
      </div>

      <div v-if="selectedTopics.length > 0" class="rounded-lg border border-slate-200 bg-white p-4">
        <div class="mb-3 flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-medium text-slate-900">已选 {{ selectedTopics.length }} 道题</p>
            <p class="text-xs text-slate-500">提交时将按当前已选题目 ID 保存。</p>
          </div>
          <Button
            label="清空"
            severity="danger"
            text
            size="small"
            @click="selectedTopics = []"
          />
        </div>

        <div class="grid gap-3">
          <div
            v-for="topic in selectedTopics"
            :key="topic.id"
            class="rounded-lg border border-slate-200 px-3 py-3"
          >
            <div class="flex flex-wrap items-center gap-2">
              <Tag v-if="topic.type" :value="getTopicTypeLabel(topic.type)" severity="info" />
              <span class="text-xs font-medium text-slate-500">ID {{ topic.id }}</span>
            </div>
            <p class="mt-2 text-sm leading-6 text-slate-900">
              {{ topic.content || `已选题目 ID ${topic.id}` }}
            </p>
          </div>
        </div>
      </div>

      <div v-else class="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-500">
        暂未选择题目
      </div>

      <TopicPickerDialog
        v-model:visible="topicPickerVisible"
        :selected-topics="selectedTopics"
        dialog-title="选择题库答题题目"
        confirm-label="确认题目"
        @confirm="handleTopicConfirm"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { MIN_TOPIC_NUMBER } from '@/features/teacher/experiment/procedure/constants'
import type { TopicDetailResponse } from '@/core/api/generated'
import { TopicPickerDialog, useQueryTags } from '@/features/teacher/topic'
import { TAG_TYPE, TOPIC_TYPE_OPTIONS } from '@/features/teacher/topic/constants'

const isRandom = defineModel<boolean>('isRandom', { default: false })
const topicNumber = defineModel<number | null>('topicNumber', { default: null })
const topicTags = defineModel<number[]>('topicTags', { default: () => [] })
const teacherSelectedTopicIdsStr = defineModel<string>('teacherSelectedTopicIdsStr', { default: '' })
const topicTypes = defineModel<number[]>('topicTypes', { default: () => [1, 2, 3] })

// 获取所有标签
const { data: tags, isLoading: isLoadingTags } = useQueryTags()

// 题型选项
const topicTypeOptions = [
  { label: '单选题', value: 1 },
  { label: '多选题', value: 2 },
  { label: '判断题', value: 3 },
]

const selectedTopics = ref<TopicDetailResponse[]>([])
const topicPickerVisible = ref(false)

// 初始化：从字符串解析 ID 数组
watch(teacherSelectedTopicIdsStr, (str) => {
  const ids = str
    ? str.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
    : []

  const currentIds = selectedTopics.value
    .map(topic => topic.id)
    .filter((id): id is number => typeof id === 'number')

  if (isSameNumberArray(currentIds, ids)) {
    return
  }

  const selectedMap = new Map(
    selectedTopics.value
      .filter((topic): topic is TopicDetailResponse & { id: number } => typeof topic.id === 'number')
      .map(topic => [topic.id, topic]),
  )

  selectedTopics.value = ids.map((id) => selectedMap.get(id) || { id })
}, { immediate: true })

// 监听选中变化，同步到字符串
watch(selectedTopics, (topics) => {
  teacherSelectedTopicIdsStr.value = topics
    .map(topic => topic.id)
    .filter((id): id is number => typeof id === 'number')
    .join(',')
}, { deep: true })

// 三类标签支持多选
const selectedSubjectTagIds = ref<number[]>([])
const selectedDifficultyTagIds = ref<number[]>([])
const selectedCustomTagIds = ref<number[]>([])

function isSameNumberArray(a: number[], b: number[]) {
  return a.length === b.length && a.every((value, index) => value === b[index])
}

function collectTagIdsByType(ids: number[]) {
  if (!tags.value) {
    return {
      subject: [] as number[],
      difficulty: [] as number[],
      custom: [] as number[],
    }
  }

  const grouped = {
    subject: [] as number[],
    difficulty: [] as number[],
    custom: [] as number[],
  }

  ids.forEach((id) => {
    const tag = tags.value?.find(t => t.id === id)
    if (!tag) return

    if (tag.type === TAG_TYPE.SUBJECT) grouped.subject.push(id)
    else if (tag.type === TAG_TYPE.DIFFICULTY) grouped.difficulty.push(id)
    else if (tag.type === TAG_TYPE.CUSTOM) grouped.custom.push(id)
  })

  return grouped
}

// 初始化：从 topicTags 数组解析各类型标签
watch([topicTags, tags], ([ids]) => {
  const grouped = collectTagIdsByType(ids)

  if (!isSameNumberArray(selectedSubjectTagIds.value, grouped.subject)) {
    selectedSubjectTagIds.value = grouped.subject
  }
  if (!isSameNumberArray(selectedDifficultyTagIds.value, grouped.difficulty)) {
    selectedDifficultyTagIds.value = grouped.difficulty
  }
  if (!isSameNumberArray(selectedCustomTagIds.value, grouped.custom)) {
    selectedCustomTagIds.value = grouped.custom
  }
}, { immediate: true, deep: true })

// 同步三类标签到父组件
watch([selectedSubjectTagIds, selectedDifficultyTagIds, selectedCustomTagIds], ([subject, difficulty, custom]) => {
  const ids = [...subject, ...difficulty, ...custom]
  if (!isSameNumberArray(topicTags.value, ids)) {
    topicTags.value = ids
  }
}, { deep: true })

// 按类型过滤标签选项
const subjectTagOptions = computed(() => {
  if (!tags.value) return []
  return tags.value
    .filter(tag => tag.type === TAG_TYPE.SUBJECT)
    .map(tag => ({ label: tag.tagName || '', value: tag.id! }))
})

const difficultyTagOptions = computed(() => {
  if (!tags.value) return []
  return tags.value
    .filter(tag => tag.type === TAG_TYPE.DIFFICULTY)
    .map(tag => ({ label: tag.tagName || '', value: tag.id! }))
})

const customTagOptions = computed(() => {
  if (!tags.value) return []
  return tags.value
    .filter(tag => tag.type === TAG_TYPE.CUSTOM)
    .map(tag => ({ label: tag.tagName || '', value: tag.id! }))
})

function getTopicTypeLabel(type: number): string {
  return TOPIC_TYPE_OPTIONS.find(option => option.value === type)?.label || '未知题型'
}

function handleTopicConfirm(topics: TopicDetailResponse[]) {
  selectedTopics.value = topics
}
</script>
