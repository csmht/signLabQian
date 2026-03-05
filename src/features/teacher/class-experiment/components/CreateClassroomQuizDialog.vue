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
            选择题库 <span class="text-red-500">*</span>
          </label>
          <Select v-model="formData.procedureTopicId" :options="topicOptions" option-label="label" option-value="value"
            placeholder="请选择题库" filter fluid :disabled="topicOptions.length === 0" />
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
import { useQueryProceduresByExperiment } from '@/features/teacher/experiment/procedure/hooks/useQueryProcedure'

interface Props {
  classExperimentId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  created: [quizId: number]
}>()

const toast = useToast()
const mutation = useCreateClassroomQuiz()

// 查询题库列表（从实验步骤中筛选类型为题目的步骤）
const proceduresQuery = useQueryProceduresByExperiment(
  computed(() => props.classExperimentId ? Number(props.classExperimentId) : undefined)
)

const topicOptions = computed(() => {
  const procedures = proceduresQuery.data.value || []
  return procedures
    .filter((p) => p.type === 3) // 类型 3 为题库答题
    .map((p) => ({
      label: `步骤${p.number} - ${p.remark || '题库'}`,
      value: p.id,
    }))
})

// 对话框状态
const visible = ref(false)

// 表单数据
interface FormData {
  quizTitle: string
  quizDescription: string
  procedureTopicId: number | undefined
  quizTimeLimit: number
}

const formData = reactive<FormData>({
  quizTitle: '',
  quizDescription: '',
  procedureTopicId: undefined,
  quizTimeLimit: 15,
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
  formData.procedureTopicId = undefined
  formData.quizTimeLimit = 15
}

const handleSubmit = async () => {
  // 验证必填项
  if (!formData.quizTitle.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入小测标题', life: 3000 })
    return
  }

  if (!formData.procedureTopicId) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择题库', life: 3000 })
    return
  }

  if (!formData.quizTimeLimit || formData.quizTimeLimit < 1) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入有效的时间限制', life: 3000 })
    return
  }

  const result = await mutation.mutateAsync({
    classExperimentId: props.classExperimentId,
    quizTitle: formData.quizTitle,
    quizDescription: formData.quizDescription,
    procedureTopicId: formData.procedureTopicId,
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
