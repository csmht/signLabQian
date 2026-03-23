<template>
  <Dialog v-model:visible="visible" header="创建课堂小测" :modal="true" :style="{ width: '100vw' }">
    <form @submit.prevent="handleSubmit">
      <div class="space-y-4">
        <!-- 小测标题 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            小测标题 <span class="text-red-500">*</span>
          </label>
          <InputText v-model="formData.quizTitle" placeholder="请输入小测标题" fluid />
        </div>

        <!-- 小测描述 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            小测描述
          </label>
          <Textarea v-model="formData.quizDescription" placeholder="请输入小测描述" rows="3" fluid />
        </div>

        <!-- 时间配置 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            是否限制时间 <span class="text-red-500">*</span>
          </label>
          <div class="flex gap-4">
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="formData.hasTimeLimit"
                :value="false"
                input-id="quiz-no-time-limit"
              />
              <label for="quiz-no-time-limit" class="text-sm">不限制</label>
            </div>
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="formData.hasTimeLimit"
                :value="true"
                input-id="quiz-has-time-limit"
              />
              <label for="quiz-has-time-limit" class="text-sm">限制时间</label>
            </div>
          </div>
        </div>

        <!-- 答题时间限制 -->
        <div v-if="formData.hasTimeLimit">
          <label class="mb-2 block text-sm font-medium text-slate-700">
            答题时间限制（分钟）<span class="text-red-500">*</span>
          </label>
          <InputNumber
            v-model="formData.quizTimeLimit"
            :min="1"
            class="w-full"
            placeholder="请输入时间限制"
          />
        </div>

        <!-- 出题模式选择 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            出题模式 <span class="text-red-500">*</span>
          </label>
          <div class="flex gap-4">
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="formData.isRandom"
                :value="true"
                input-id="random-mode"
              />
              <label for="random-mode" class="text-sm">随机抽题</label>
            </div>
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="formData.isRandom"
                :value="false"
                input-id="manual-mode"
              />
              <label for="manual-mode" class="text-sm">手动选题</label>
            </div>
          </div>
        </div>

        <!-- 随机抽题模式配置 -->
        <div v-if="formData.isRandom" class="space-y-4 rounded-lg border border-slate-200 p-4 bg-slate-50">
          <h4 class="font-medium text-slate-900">随机抽题配置</h4>

          <!-- 题目数量 -->
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              题目数量 <span class="text-red-500">*</span>
            </label>
            <InputNumber
              v-model="formData.topicNumber"
              :min="1"
              :max="100"
              class="w-full"
              placeholder="请输入题目数量"
            />
          </div>

          <!-- 题型选择 -->
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              题目类型 <span class="text-red-500">*</span>
            </label>
            <MultiSelect
              v-model="formData.topicTypes"
              :options="topicTypeOptions"
              option-label="label"
              option-value="value"
              placeholder="请选择题目类型"
              display="chip"
              class="w-full"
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
        </div>

        <!-- 手动选题模式 -->
        <div v-else class="space-y-4 rounded-lg border border-slate-200 p-4 bg-slate-50">
          <h4 class="font-medium text-slate-900">手动选题</h4>
          <p class="text-sm text-slate-600">请从题库中选择要添加到小测的题目</p>

          <!-- 题目筛选 -->
          <div class="flex gap-2">
            <InputText
              v-model="topicSearchKeyword"
              placeholder="搜索题目内容..."
              class="flex-1"
              @keyup.enter="handleSearch"
            />
            <Button
              label="搜索"
              severity="secondary"
              outlined
              size="small"
              @click="handleSearch"
            />
          </div>

          <!-- 题目列表 DataTable -->
          <DataTable
            :value="topicList"
            :loading="topicQuery.query.isLoading.value"
            :paginator="true"
            :rows="topicPageSize"
            :total-records="topicQuery.total.value || 0"
            :rows-per-page-options="[10, 20, 50]"
            :lazy="true"
            :first="((topicQuery.current.value || 1) - 1) * topicPageSize"
            @page="handlePageChange"
            class="bg-white"
            v-model:selection="selectedTopics"
            data-key="id"
          >
            <template #header>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-600">已选 {{ selectedTopics.length }} 道题</span>
                <Button
                  v-if="selectedTopics.length > 0"
                  label="清空已选"
                  severity="danger"
                  text
                  size="small"
                  @click="selectedTopics = []"
                />
              </div>
            </template>
            <Column style="width: 3rem">
              <template #header>
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  :indeterminate.prop="isIndeterminate"
                  @change="toggleSelectAll"
                />
              </template>
              <template #body="{ data }">
                <input
                  type="checkbox"
                  :checked="selectedTopics.some(t => t.id === data.id)"
                  @change.stop="toggleTopicSelection(data)"
                />
              </template>
            </Column>
            <Column field="type" header="题型" style="width: 80px">
              <template #body="{ data }">
                <Tag :value="getTopicTypeLabel(data.type!)" size="small" severity="info" />
              </template>
            </Column>
            <Column field="content" header="题目内容">
              <template #body="{ data }">
                <span class="text-sm text-slate-900 line-clamp-2">{{ data.content }}</span>
              </template>
            </Column>
            <Column field="tags" header="标签">
              <template #body="{ data }">
                <div class="flex flex-wrap gap-1">
                  <Tag
                    v-for="tag in data.tags"
                    :key="tag.tagId"
                    :value="tag.tagName"
                    size="small"
                    severity="secondary"
                  />
                </div>
              </template>
            </Column>
          </DataTable>

          <!-- 已选题目 ID 列表（隐藏，用于提交） -->
          <input type="hidden" :value="selectedTopicIds.join(',')" />
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-2">
        <Button label="取消" outlined @click="handleCancel" />
        <Button label="创建" type="submit" :loading="mutation.isPending.value" />
      </div>
    </form>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useCreateClassroomQuiz } from '@/features/teacher/class-experiment/hooks/useClassroomQuiz'
import { useQueryTopicPage, useQueryTags } from '@/features/teacher/topic/hooks'
import { TAG_TYPE, TOPIC_TYPE_OPTIONS } from '@/features/teacher/topic/constants'
import { CLASSROOM_QUIZ_UNLIMITED_MINUTES } from '@/features/shared/utils/classroomQuiz'
import type { TopicDetailResponse } from '@/core/api/generated'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  created: []
}>()

const toast = useToast()
const mutation = useCreateClassroomQuiz()

// 查询标签列表
const { data: tags, isLoading: isLoadingTags } = useQueryTags()

// 题型选项
const topicTypeOptions = [
  { label: '单选题', value: 1 },
  { label: '多选题', value: 2 },
  { label: '判断题', value: 3 },
]

// 三类标签支持多选（可选）
const selectedSubjectTagIds = ref<number[]>([])
const selectedDifficultyTagIds = ref<number[]>([])
const selectedCustomTagIds = ref<number[]>([])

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

// 手动选题相关
const topicSearchKeyword = ref('')
const topicPageSize = 10

// 查询题目列表
const topicQuery = useQueryTopicPage({
  current: 1,
  size: topicPageSize,
  keyword: '',
})

const topicList = computed(() => topicQuery.topics.value || [])

// 已选题目列表（用于 DataTable 显示）
const selectedTopics = ref<TopicDetailResponse[]>([])

// 已选题目 ID 列表（用于提交）
const selectedTopicIds = computed(() => selectedTopics.value.map((t: TopicDetailResponse) => t.id!).filter((id: number | null) => id != null))

// 是否全选
const isAllSelected = computed(() => {
  return topicList.value.length > 0 && topicList.value.every((t: TopicDetailResponse) => selectedTopics.value.some((s: TopicDetailResponse) => s.id === t.id))
})

// 是否部分选中
const isIndeterminate = computed(() => {
  return topicList.value.some((t: TopicDetailResponse) => selectedTopics.value.some((s: TopicDetailResponse) => s.id === t.id)) && !isAllSelected.value
})

// 全选/取消全选
const toggleSelectAll = () => {
  if (isAllSelected.value) {
    // 取消全选当前页
    const currentPageIds = topicList.value.map((t: TopicDetailResponse) => t.id)
    selectedTopics.value = selectedTopics.value.filter((t: TopicDetailResponse) => !currentPageIds.includes(t.id!))
  } else {
    // 选中当前页所有
    const currentPageIds = new Set(topicList.value.map((t: TopicDetailResponse) => t.id))
    const newTopics = topicList.value.filter((t: TopicDetailResponse) => !currentPageIds.has(t.id!))
    selectedTopics.value = [...selectedTopics.value, ...newTopics]
  }
}

// 切换题目选择状态
const toggleTopicSelection = (topic: TopicDetailResponse) => {
  const index = selectedTopics.value.findIndex((t: TopicDetailResponse) => t.id === topic.id)
  if (index > -1) {
    selectedTopics.value.splice(index, 1)
  } else {
    selectedTopics.value.push(topic)
  }
}

// 分页变化
const handlePageChange = (event: { page: number }) => {
  topicQuery.current.value = event.page + 1
}

// 搜索
const handleSearch = () => {
  topicQuery.current.value = 1
  topicQuery.keyword.value = topicSearchKeyword.value
}

// 根据类型获取题型标签
function getTopicTypeLabel(type: number): string {
  const option = TOPIC_TYPE_OPTIONS.find(opt => opt.value === type)
  return option?.label || '未知'
}

// 对话框状态
const visible = ref(false)

// 表单数据
interface FormData {
  quizTitle: string
  quizDescription: string
  topicTags: number[]
  topicNumber: number
  quizTimeLimit: number | null
  topicTypes: number[]
  isRandom: boolean
  hasTimeLimit: boolean
}

const DEFAULT_QUIZ_TIME_LIMIT = 15
const lastLimitedQuizTimeLimit = ref(DEFAULT_QUIZ_TIME_LIMIT)

const formData = reactive<FormData>({
  quizTitle: '',
  quizDescription: '',
  topicTags: [],
  topicNumber: 5,
  quizTimeLimit: CLASSROOM_QUIZ_UNLIMITED_MINUTES,
  topicTypes: [1, 2, 3],
  isRandom: true,
  hasTimeLimit: false,
})

function isSameNumberArray(a: number[], b: number[]) {
  return a.length === b.length && a.every((value, index) => value === b[index])
}

// 监听三类标签变化，同步到 topicTags
watch([selectedSubjectTagIds, selectedDifficultyTagIds, selectedCustomTagIds], ([subject, difficulty, custom]) => {
  const ids = [...subject, ...difficulty, ...custom]
  if (!isSameNumberArray(formData.topicTags, ids)) {
    formData.topicTags = ids
  }
}, { deep: true })

watch(() => formData.hasTimeLimit, (hasTimeLimit) => {
  if (hasTimeLimit) {
    formData.quizTimeLimit = lastLimitedQuizTimeLimit.value
    return
  }

  formData.quizTimeLimit = CLASSROOM_QUIZ_UNLIMITED_MINUTES
})

watch(() => formData.quizTimeLimit, (quizTimeLimit) => {
  if (
    formData.hasTimeLimit
    && typeof quizTimeLimit === 'number'
    && quizTimeLimit >= 1
  ) {
    lastLimitedQuizTimeLimit.value = quizTimeLimit
  }
})

function open() {
  resetForm()
  visible.value = true
}

function handleCancel() {
  visible.value = false
}

function resetForm() {
  formData.quizTitle = ''
  formData.quizDescription = ''
  formData.topicTags = []
  formData.topicNumber = 5
  lastLimitedQuizTimeLimit.value = DEFAULT_QUIZ_TIME_LIMIT
  formData.hasTimeLimit = false
  formData.quizTimeLimit = CLASSROOM_QUIZ_UNLIMITED_MINUTES
  formData.topicTypes = [1, 2, 3]
  formData.isRandom = true
  selectedSubjectTagIds.value = []
  selectedDifficultyTagIds.value = []
  selectedCustomTagIds.value = []
  selectedTopics.value = []
  topicSearchKeyword.value = ''
  topicQuery.current.value = 1
  topicQuery.keyword.value = ''
}

const handleSubmit = async () => {
  // 验证必填项
  if (!formData.quizTitle.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入小测标题', life: 3000 })
    return
  }

  if (formData.hasTimeLimit && (!formData.quizTimeLimit || formData.quizTimeLimit < 1)) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的时间限制', life: 3000 })
    return
  }

  const quizTimeLimit = formData.hasTimeLimit
    ? formData.quizTimeLimit!
    : CLASSROOM_QUIZ_UNLIMITED_MINUTES

  if (formData.isRandom) {
    // 随机抽题模式验证
    if (!formData.topicNumber || formData.topicNumber < 1) {
      toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的题目数量', life: 3000 })
      return
    }

    if (formData.topicTypes.length === 0) {
      toast.add({ severity: 'warn', summary: '提示', detail: '请至少选择一种题目类型', life: 3000 })
      return
    }

    // 标签为可选
    const topicTags = formData.topicTags.length > 0 ? formData.topicTags : undefined

    const result = await mutation.mutateAsync({
      classExperimentId: props.classExperimentId,
      quizTitle: formData.quizTitle,
      quizDescription: formData.quizDescription,
      isRandom: true,
      topicTags,
      topicNumber: formData.topicNumber,
      topicTypes: formData.topicTypes,
      quizTimeLimit,
    })

    const quizId = result.data?.data
    if (quizId) {
      emit('created')
      visible.value = false
    }
  } else {
    // 手动选题模式验证
    if (selectedTopicIds.value.length === 0) {
      toast.add({ severity: 'warn', summary: '提示', detail: '请至少选择一道题目', life: 3000 })
      return
    }

    const result = await mutation.mutateAsync({
      classExperimentId: props.classExperimentId,
      quizTitle: formData.quizTitle,
      quizDescription: formData.quizDescription,
      isRandom: false,
      teacherSelectedTopicIds: selectedTopicIds.value,
      quizTimeLimit,
    })

    const quizId = result.data?.data
    if (quizId) {
      emit('created')
      visible.value = false
    }
  }
}

defineExpose({ open })
</script>
