<template>
  <Dialog v-model:visible="visible" header="创建课堂小测" :modal="true" :style="{ width: '100vw' }">
    <form @submit.prevent="handleSubmit">
      <div class="flex flex-col gap-4">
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

        <!-- 题库选择 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            选择题库（标签） <span class="text-red-500">*</span>
          </label>
          <MultiSelect
            v-model="formData.topicTags"
            :options="tagOptions"
            option-label="label"
            option-value="value"
            placeholder="请选择题库标签"
            display="chip"
            fluid
          />
        </div>

        <!-- 题目数量 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            题目数量 <span class="text-red-500">*</span>
          </label>
          <InputNumber v-model="formData.topicNumber" placeholder="请输入题目数量" :min="1" :max="100" fluid />
        </div>

        <!-- 时间限制 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            答题时间限制（分钟）<span class="text-red-500">*</span>
          </label>
          <InputNumber v-model="formData.quizTimeLimit" placeholder="请输入时间限制" :min="1" :max="180" fluid />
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
import { ref, reactive, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useCreateClassroomQuiz } from '../hooks/useClassroomQuiz'
import { useQueryTopicPage } from '@/features/teacher/topic/hooks'
import type { TopicDetailResponse, Tag } from '@/core/api/generated'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  created: [quizId: number]
}>()

const toast = useToast()
const mutation = useCreateClassroomQuiz()

// 查询标签列表（从题目数据中获取）
const { query } = useQueryTopicPage({
  current: 1,
  size: 100,
})

const tagOptions = computed(() => {
  const topics = query.data.value?.records || []
  const tagMap = new Map<number, { label: string; value: number }>()
  topics.forEach((topic: TopicDetailResponse) => {
    topic.tags?.forEach((tag: Tag) => {
      if (tag.id && !tagMap.has(tag.id)) {
        tagMap.set(tag.id, {
          label: tag.tagName || `标签${tag.id}`,
          value: tag.id,
        })
      }
    })
  })
  return Array.from(tagMap.values())
})

// 对话框状态
const visible = ref(false)

// 表单数据
interface FormData {
  quizTitle: string
  quizDescription: string
  topicTags: number[]
  quizTimeLimit: number
  topicNumber: number
}

const formData = reactive<FormData>({
  quizTitle: '',
  quizDescription: '',
  topicTags: [],
  quizTimeLimit: 15,
  topicNumber: 5,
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
  formData.quizTimeLimit = 15
  formData.topicNumber = 5
}

const handleSubmit = async () => {
  // 验证必填项
  if (!formData.quizTitle.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入小测标题', life: 3000 })
    return
  }

  if (formData.topicTags.length === 0) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择题库标签', life: 3000 })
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
    topicTypes: [1, 2, 3], // 默认包含单选、多选、判断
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
