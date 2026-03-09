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

        <!-- 时间限制 -->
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

        <!-- 三类标签选择：学科、难度、自定义各选一个 -->
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              学科标签 <span class="text-red-500">*</span>
            </label>
            <Select
              v-model="selectedSubjectTagId"
              :options="subjectTagOptions"
              option-label="label"
              option-value="value"
              placeholder="请选择学科"
              :loading="isLoadingTags"
              class="w-full"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              难度标签 <span class="text-red-500">*</span>
            </label>
            <Select
              v-model="selectedDifficultyTagId"
              :options="difficultyTagOptions"
              option-label="label"
              option-value="value"
              placeholder="请选择难度"
              :loading="isLoadingTags"
              class="w-full"
            />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              自定义标签 <span class="text-red-500">*</span>
            </label>
            <Select
              v-model="selectedCustomTagId"
              :options="customTagOptions"
              option-label="label"
              option-value="value"
              placeholder="请选择自定义标签"
              :loading="isLoadingTags"
              class="w-full"
            />
          </div>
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
import { useQueryTags } from '@/features/teacher/topic/hooks'
import { TAG_TYPE } from '@/features/teacher/topic/constants'
import type { Tag } from '@/core/api/generated'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  created: [quizId: number]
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

// 三类标签各选一个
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
}

const formData = reactive<FormData>({
  quizTitle: '',
  quizDescription: '',
  topicTags: [],
  topicNumber: 5,
  quizTimeLimit: 15,
  topicTypes: [1, 2, 3],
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
  selectedSubjectTagId.value = null
  selectedDifficultyTagId.value = null
  selectedCustomTagId.value = null
}

const handleSubmit = async () => {
  // 验证必填项
  if (!formData.quizTitle.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入小测标题', life: 3000 })
    return
  }

  // 验证三类标签是否都已选择
  if (selectedSubjectTagId.value === null) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择学科标签', life: 3000 })
    return
  }

  if (selectedDifficultyTagId.value === null) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择难度标签', life: 3000 })
    return
  }

  if (selectedCustomTagId.value === null) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择自定义标签', life: 3000 })
    return
  }

  if (!formData.quizTimeLimit || formData.quizTimeLimit < 1) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的时间限制', life: 3000 })
    return
  }

  if (!formData.topicNumber || formData.topicNumber < 1) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的题目数量', life: 3000 })
    return
  }

  const result = await mutation.mutateAsync({
    classExperimentId: props.classExperimentId,
    quizTitle: formData.quizTitle,
    quizDescription: formData.quizDescription,
    isRandom: true,
    topicTags: formData.topicTags,
    topicNumber: formData.topicNumber,
    topicTypes: formData.topicTypes,
    quizTimeLimit: formData.quizTimeLimit,
  })

  const quizId = result.data?.data
  if (quizId) {
    emit('created', quizId)
    visible.value = false
  }
}

defineExpose({ open })
</script>
