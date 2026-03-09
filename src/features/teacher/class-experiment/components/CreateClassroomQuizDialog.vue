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

        <!-- 答题时间限制 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            答题时间限制（分钟）<span class="text-red-500">*</span>
          </label>
          <InputNumber
            v-model="formData.quizTimeLimit"
            :min="1"
            :max="180"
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
                :input-value="true"
                input-id="random-mode"
              />
              <label for="random-mode" class="text-sm">随机抽题</label>
            </div>
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="formData.isRandom"
                :input-value="false"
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

          <!-- 三类标签选择：学科、难度、自定义各选一个 -->
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="mb-2 block text-sm font-medium text-slate-700">
                学科标签
              </label>
              <Select
                v-model="selectedSubjectTagId"
                :options="subjectTagOptions"
                option-label="label"
                option-value="value"
                placeholder="请选择学科"
                :loading="isLoadingTags"
                class="w-full"
                clearable
              />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-slate-700">
                难度标签
              </label>
              <Select
                v-model="selectedDifficultyTagId"
                :options="difficultyTagOptions"
                option-label="label"
                option-value="value"
                placeholder="请选择难度"
                :loading="isLoadingTags"
                class="w-full"
                clearable
              />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-slate-700">
                自定义标签
              </label>
              <Select
                v-model="selectedCustomTagId"
                :options="customTagOptions"
                option-label="label"
                option-value="value"
                placeholder="请选择自定义标签"
                :loading="isLoadingTags"
                class="w-full"
                clearable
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
            />
            <Button
              label="搜索"
              severity="secondary"
              outlined
              size="small"
              @click="refetchTopics"
            />
          </div>

          <!-- 题目列表 -->
          <div class="space-y-2">
            <div
              v-for="topic in topicList"
              :key="topic.id"
              class="flex items-center justify-between p-3 rounded-md border border-slate-200 bg-white hover:border-primary cursor-pointer transition-colors"
              :class="{ 'border-primary bg-primary-50': selectedTopicIds.includes(topic.id!) }"
              @click="toggleTopicSelection(topic.id!)"
            >
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <Tag :value="getTopicTypeLabel(topic.type!)" size="small" severity="info" />
                  <span class="text-sm text-slate-900 line-clamp-2">{{ topic.content }}</span>
                </div>
                <div class="flex items-center gap-2 mt-1">
                  <Tag
                    v-for="tag in topic.tags"
                    :key="tag.tagId"
                    :value="tag.tagName"
                    size="small"
                    severity="secondary"
                  />
                </div>
              </div>
              <i
                v-if="selectedTopicIds.includes(topic.id!)"
                class="pi pi-check-circle text-primary text-xl"
              ></i>
              <i
                v-else
                class="pi pi-circle text-slate-300 text-xl"
              ></i>
            </div>

            <!-- 加载更多 -->
            <div v-if="hasNextPage" class="text-center">
              <Button
                label="加载更多"
                severity="secondary"
                outlined
                size="small"
                :loading="topicQuery.query.isLoading.value"
                @click="loadMoreTopics"
              />
            </div>
          </div>

          <!-- 已选题目统计 -->
          <div class="flex items-center justify-between pt-2 border-t border-slate-200">
            <span class="text-sm text-slate-600">已选 {{ selectedTopicIds.length }} 道题</span>
            <Button
              v-if="selectedTopicIds.length > 0"
              label="清空已选"
              severity="danger"
              text
              size="small"
              @click="selectedTopicIds = []"
            />
          </div>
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
import { useCreateClassroomQuiz } from '../hooks/useClassroomQuiz'
import { useQueryTopicPage, useQueryTags } from '@/features/teacher/topic/hooks'
import { TAG_TYPE, TOPIC_TYPE_OPTIONS } from '@/features/teacher/topic/constants'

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

// 三类标签各选一个（可选）
const selectedSubjectTagId = ref<number | null>(null)
const selectedDifficultyTagId = ref<number | null>(null)
const selectedCustomTagId = ref<number | null>(null)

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
const topicPage = ref(1)
const topicPageSize = 10

// 查询题目列表
const topicQuery = useQueryTopicPage({
  current: topicPage.value,
  size: topicPageSize,
  keyword: topicSearchKeyword.value,
})

const topicList = computed(() => topicQuery.topics.value || [])
const hasNextPage = computed(() => {
  const total = topicQuery.total.value || 0
  const current = topicPage.value || 1
  const size = topicPageSize
  return current * size < total
})

const loadMoreTopics = () => {
  topicPage.value++
  topicQuery.current.value = topicPage.value
}

const refetchTopics = () => {
  topicPage.value = 1
  topicQuery.current.value = 1
  topicQuery.keyword.value = topicSearchKeyword.value
  topicQuery.query.refetch()
}

// 已选题目 ID 列表
const selectedTopicIds = ref<number[]>([])

// 切换题目选择状态
const toggleTopicSelection = (topicId: number) => {
  const index = selectedTopicIds.value.indexOf(topicId)
  if (index > -1) {
    selectedTopicIds.value.splice(index, 1)
  } else {
    selectedTopicIds.value.push(topicId)
  }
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
  quizTimeLimit: number
  topicTypes: number[]
  isRandom: boolean
}

const formData = reactive<FormData>({
  quizTitle: '',
  quizDescription: '',
  topicTags: [],
  topicNumber: 5,
  quizTimeLimit: 15,
  topicTypes: [1, 2, 3],
  isRandom: true,
})

// 监听三类标签变化，同步到 topicTags
watch([selectedSubjectTagId, selectedDifficultyTagId, selectedCustomTagId], ([subject, difficulty, custom]) => {
  const ids: number[] = []
  if (subject !== null) ids.push(subject)
  if (difficulty !== null) ids.push(difficulty)
  if (custom !== null) ids.push(custom)
  formData.topicTags = ids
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
  formData.quizTimeLimit = 15
  formData.topicTypes = [1, 2, 3]
  formData.isRandom = true
  selectedSubjectTagId.value = null
  selectedDifficultyTagId.value = null
  selectedCustomTagId.value = null
  selectedTopicIds.value = []
  topicSearchKeyword.value = ''
  topicPage.value = 1
}

const handleSubmit = async () => {
  // 验证必填项
  if (!formData.quizTitle.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入小测标题', life: 3000 })
    return
  }

  if (!formData.quizTimeLimit || formData.quizTimeLimit < 1) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的时间限制', life: 3000 })
    return
  }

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
      quizTimeLimit: formData.quizTimeLimit,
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
      quizTimeLimit: formData.quizTimeLimit,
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
