<template>
  <Dialog v-model:visible="visible" :header="isEdit ? '编辑题目' : '新增题目'" modal :style="{ maxWidth: '100vw' }">
    <form >
      <div class="space-y-4">
        <!-- 题目类型 -->
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">题目类型 <span class="text-red-500">*</span></label>
          <Select
            v-model="formData.type"
            :options="TOPIC_TYPE_OPTIONS"
            option-label="label"
            option-value="value"
            placeholder="请选择题目类型"
            class="w-full"
            :disabled="isEdit"
          />
        </div>

        <!-- 题目内容 -->
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">题目内容 <span class="text-red-500">*</span></label>
          <Textarea
            v-model="formData.content"
            placeholder="请输入题目内容"
            rows="3"
            class="w-full"
          />
        </div>

        <!-- 选项（单选/多选题需要） -->
        <TopicChoiceInput
          v-if="showChoices"
          :choice-list="choiceList"
          @update:choice-list="choiceList = $event"
          @add-choice="addChoice"
        />

        <!-- 正确答案 -->
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">正确答案 <span class="text-red-500">*</span></label>
          <TopicAnswerInput
            :type="formData.type || 0"
            :choice-list="choiceList"
            :model-value="formData.correctAnswer || ''"
            @update:model-value="formData.correctAnswer = $event"
            :selected-choices="selectedChoices"
            @update:selected-choices="selectedChoices = $event"
          />
        </div>

        <!-- 标签选择 -->
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">标签</label>
          <div class="space-y-3">
            <!-- 学科标签 -->
            <div>
              <label class="block text-xs text-slate-600 mb-1">学科标签 <span class="text-red-500">*</span></label>
              <MultiSelect
                v-model="selectedSubjectTags"
                :options="subjectTagOptions"
                option-label="tagName"
                option-value="id"
                placeholder="选择学科标签"
                class="w-full"
                display="chip"
                :filter="true"
              />
              <!-- 快速创建学科标签 -->
              <div class="flex gap-2 mt-2">
                <InputText
                  v-model="newSubjectTagName"
                  placeholder="输入新学科标签名称（按回车快速创建）"
                  class="flex-1"
                  @keyup.enter="createNewSubjectTag"
                />
                <Button
                  label="创建"
                  size="small"
                  :disabled="!newSubjectTagName.trim() || isCreatingSubjectTag"
                  :loading="isCreatingSubjectTag"
                  @click="createNewSubjectTag"
                />
              </div>
            </div>

            <!-- 难度标签 -->
            <div>
              <label class="block text-xs text-slate-600 mb-1">难度标签 <span class="text-red-500">*</span></label>
              <MultiSelect
                v-model="selectedDifficultyTags"
                :options="difficultyTagOptions"
                option-label="tagName"
                option-value="id"
                placeholder="选择难度标签"
                class="w-full"
                display="chip"
                :filter="true"
              />
              <!-- 快速创建难度标签 -->
              <div class="flex gap-2 mt-2">
                <InputText
                  v-model="newDifficultyTagName"
                  placeholder="输入新难度标签名称（按回车快速创建）"
                  class="flex-1"
                  @keyup.enter="createNewDifficultyTag"
                />
                <Button
                  label="创建"
                  size="small"
                  :disabled="!newDifficultyTagName.trim() || isCreatingDifficultyTag"
                  :loading="isCreatingDifficultyTag"
                  @click="createNewDifficultyTag"
                />
              </div>
            </div>

            <!-- 自定义标签 -->
            <div>
              <label class="block text-xs text-slate-600 mb-1">自定义标签</label>
              <MultiSelect
                v-model="selectedCustomTags"
                :options="customTagOptions"
                option-label="tagName"
                option-value="id"
                placeholder="选择自定义标签"
                class="w-full"
                display="chip"
                :filter="true"
              />
              <!-- 快速创建自定义标签 -->
              <div class="flex gap-2 mt-2">
                <InputText
                  v-model="newCustomTagName"
                  placeholder="输入新自定义标签名称（按回车快速创建）"
                  class="flex-1"
                  @keyup.enter="createNewCustomTag"
                />
                <Button
                  label="创建"
                  size="small"
                  :disabled="!newCustomTagName.trim() || isCreatingCustomTag"
                  :loading="isCreatingCustomTag"
                  @click="createNewCustomTag"
                />
              </div>
            </div>

            <!-- 已选择的标签显示 -->
            <div v-if="selectedTags.length > 0" class="flex flex-wrap gap-2 mt-2">
              <Tag
                v-for="tagId in selectedTags"
                :key="tagId"
                :value="getTagNameById(tagId)"
                class="text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </form>

    <template #footer>
      <Button label="取消" severity="secondary" @click="close" />
      <Button
        label="确定"
        @click="handleSubmit"
        :loading="createMutation.isPending.value || updateMutation.isPending.value"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue"
import type { CreateTopicRequest, UpdateTopicRequest } from "@/core/api/generated"
import { TOPIC_TYPE_OPTIONS, TOPIC_TYPE, TAG_TYPE } from "@/features/teacher/topic/constants"
import { useQueryTags, useCreateTag, useCreateTopic, useUpdateTopic } from "@/features/teacher/topic/hooks"
import {
  buildTopicFormState,
  buildTopicSubmitPayload,
  createEmptyChoiceList,
  getChoiceListSignature,
  mergeTagGroups,
  TOPIC_SUBMIT_ERROR_MESSAGES,
} from "@/features/teacher/topic/utils/topicForm"
import { toast } from "@/core/utils/toast"
import TopicChoiceInput from "./TopicChoiceInput.vue"
import TopicAnswerInput from "./TopicAnswerInput.vue"

interface Emits {
  (e: 'refresh'): void
}

const emit = defineEmits<Emits>()

// ✅ 状态封装在组件内部
const visible = ref(false)
const isEdit = ref(false)
const editTopicId = ref<number>()

// ✅ 查询标签列表
const { data: tags, refetch: refetchTags } = useQueryTags()

// 新标签名称（三个类型分别存储）
const newSubjectTagName = ref("")
const newDifficultyTagName = ref("")
const newCustomTagName = ref("")

// 表单数据
const formData = ref<Partial<CreateTopicRequest>>({
  type: undefined,
  content: "",
  choices: undefined,
  correctAnswer: "",
  tagIds: [],
})

// 选项列表
const choiceList = ref<string[]>(createEmptyChoiceList())

// 多选选中的选项（临时存储）
const selectedChoices = ref<string[]>([])

// 选中的标签（按类型分组）
const selectedSubjectTags = ref<number[]>([])
const selectedDifficultyTags = ref<number[]>([])
const selectedCustomTags = ref<number[]>([])

// ✅ 使用 Hook 创建标签
const createTagMutation = useCreateTag()

// ✅ 使用 Hook 创建/更新题目
const createMutation = useCreateTopic()
const updateMutation = useUpdateTopic()
let suspendChoiceReset = false
let lastChoiceSignature = getChoiceListSignature(choiceList.value)

function resetDraftTagNames() {
  newSubjectTagName.value = ""
  newDifficultyTagName.value = ""
  newCustomTagName.value = ""
}

function resetAnswerState() {
  selectedChoices.value = []
  formData.value.correctAnswer = ""
}

function syncChoiceSignature() {
  lastChoiceSignature = getChoiceListSignature(choiceList.value)
}

function applyTopicFormState(topicState: ReturnType<typeof buildTopicFormState>) {
  suspendChoiceReset = true
  choiceList.value = topicState.choiceList
  selectedChoices.value = topicState.selectedChoices
  selectedSubjectTags.value = topicState.tagGroups.subject
  selectedDifficultyTags.value = topicState.tagGroups.difficulty
  selectedCustomTags.value = topicState.tagGroups.custom
  formData.value = topicState.formData
  resetDraftTagNames()
  syncChoiceSignature()
  suspendChoiceReset = false
}

// 创建学科标签
const createNewSubjectTag = async () => {
  const trimmedName = newSubjectTagName.value.trim()
  if (!trimmedName) return

  // 检查标签是否已存在
  const existingTag = tags.value?.find(t => t.tagName === trimmedName && t.type === TAG_TYPE.SUBJECT)
  if (existingTag) {
    toast.warn(`学科标签"${trimmedName}"已存在，请从列表中选择`)
    return
  }

  const response = await createTagMutation.mutateAsync({
    tagName: trimmedName,
    type: TAG_TYPE.SUBJECT,
  })

  const newTagId = response.data?.data
  if (newTagId && !selectedSubjectTags.value.includes(newTagId)) {
    selectedSubjectTags.value.push(newTagId)
  }

  newSubjectTagName.value = ""
  await refetchTags()
}

// 创建难度标签
const createNewDifficultyTag = async () => {
  const trimmedName = newDifficultyTagName.value.trim()
  if (!trimmedName) return

  // 检查标签是否已存在
  const existingTag = tags.value?.find(t => t.tagName === trimmedName && t.type === TAG_TYPE.DIFFICULTY)
  if (existingTag) {
    toast.warn(`难度标签"${trimmedName}"已存在，请从列表中选择`)
    return
  }

  const response = await createTagMutation.mutateAsync({
    tagName: trimmedName,
    type: TAG_TYPE.DIFFICULTY,
  })

  const newTagId = response.data?.data
  if (newTagId && !selectedDifficultyTags.value.includes(newTagId)) {
    selectedDifficultyTags.value.push(newTagId)
  }

  newDifficultyTagName.value = ""
  await refetchTags()
}

// 创建自定义标签
const createNewCustomTag = async () => {
  const trimmedName = newCustomTagName.value.trim()
  if (!trimmedName) return

  // 检查标签是否已存在
  const existingTag = tags.value?.find(t => t.tagName === trimmedName && t.type === TAG_TYPE.CUSTOM)
  if (existingTag) {
    toast.warn(`自定义标签"${trimmedName}"已存在，请从列表中选择`)
    return
  }

  const response = await createTagMutation.mutateAsync({
    tagName: trimmedName,
    type: TAG_TYPE.CUSTOM,
  })

  const newTagId = response.data?.data
  if (newTagId && !selectedCustomTags.value.includes(newTagId)) {
    selectedCustomTags.value.push(newTagId)
  }

  newCustomTagName.value = ""
  await refetchTags()
}

// 是否正在创建标签
const isCreatingSubjectTag = computed(() => createTagMutation.isPending.value)
const isCreatingDifficultyTag = computed(() => createTagMutation.isPending.value)
const isCreatingCustomTag = computed(() => createTagMutation.isPending.value)

// 所有选中的标签（合并）
const selectedTags = computed(() => {
  return mergeTagGroups({
    subject: selectedSubjectTags.value,
    difficulty: selectedDifficultyTags.value,
    custom: selectedCustomTags.value,
  })
})

// 按类型过滤的标签选项
const subjectTagOptions = computed(() => {
  return tags.value?.filter(t => t.type === TAG_TYPE.SUBJECT) || []
})

const difficultyTagOptions = computed(() => {
  return tags.value?.filter(t => t.type === TAG_TYPE.DIFFICULTY) || []
})

const customTagOptions = computed(() => {
  return tags.value?.filter(t => t.type === TAG_TYPE.CUSTOM) || []
})

// 是否显示选项
const showChoices = computed(() => formData.value.type === TOPIC_TYPE.SINGLE_CHOICE || formData.value.type === TOPIC_TYPE.MULTIPLE_CHOICE)

// 添加选项
function addChoice() {
  choiceList.value.push("")
}

// 打开对话框（新增）
function open() {
  isEdit.value = false
  editTopicId.value = undefined
  suspendChoiceReset = true
  formData.value = {
    type: undefined,
    content: "",
    choices: undefined,
    correctAnswer: "",
    tagIds: [],
  }
  choiceList.value = createEmptyChoiceList()
  resetAnswerState()
  selectedSubjectTags.value = []
  selectedDifficultyTags.value = []
  selectedCustomTags.value = []
  resetDraftTagNames()
  syncChoiceSignature()
  suspendChoiceReset = false
  visible.value = true
}

// 打开对话框（编辑）
function openEdit(topic: { id?: number; type?: number; content?: string; choices?: string; correctAnswer?: string; tags?: Array<{ tagId?: number; tagType?: string }> }) {
  isEdit.value = true
  editTopicId.value = topic.id

  try {
    applyTopicFormState(buildTopicFormState(topic))
  } catch (error) {
    isEdit.value = false
    editTopicId.value = undefined
    close()
    toast.error(error instanceof Error ? error.message : '题目答案格式错误')
    return
  }

  visible.value = true
}

// 关闭对话框
function close() {
  resetDraftTagNames()
  visible.value = false
}

// 提交表单
async function handleSubmit() {
  const submitResult = buildTopicSubmitPayload({
    type: formData.value.type,
    content: formData.value.content,
    correctAnswer: formData.value.correctAnswer,
    showChoices: showChoices.value,
    choiceList: choiceList.value,
    selectedChoices: selectedChoices.value,
    tagGroups: {
      subject: selectedSubjectTags.value,
      difficulty: selectedDifficultyTags.value,
      custom: selectedCustomTags.value,
    },
  })
  if (submitResult.error) {
    toast.warn(TOPIC_SUBMIT_ERROR_MESSAGES[submitResult.error])
    return
  }

  formData.value = {
    ...formData.value,
    ...submitResult.payload,
  }

  if (!isEdit.value) {
    // 新增：直接调用 hook
    await createMutation.mutateAsync(formData.value as CreateTopicRequest)
  } else {
    // 编辑：直接调用 hook
    await updateMutation.mutateAsync({
      id: editTopicId.value!,
      ...formData.value,
    } as UpdateTopicRequest)
  }

  // 成功后关闭对话框并刷新列表
  close()
  emit("refresh")
}

// 监听类型变化，重置选项和答案（仅在新增模式下）
watch(() => formData.value.type, () => {
  // 编辑模式下不重置，避免覆盖已加载的数据
  if (isEdit.value) return
  suspendChoiceReset = true
  choiceList.value = createEmptyChoiceList()
  resetAnswerState()
  syncChoiceSignature()
  suspendChoiceReset = false
})

watch(choiceList, () => {
  if (suspendChoiceReset) {
    return
  }

  const nextSignature = getChoiceListSignature(choiceList.value)
  if (nextSignature === lastChoiceSignature) {
    return
  }

  lastChoiceSignature = nextSignature
  resetAnswerState()
}, { deep: true })

// 根据 tagId 获取标签名称
function getTagNameById(tagId: number): string {
  const tag = tags.value?.find(t => t.id === tagId)
  return tag?.tagName || `标签${tagId}`
}

// ✅ 暴露方法
defineExpose({
  open,
  openEdit,
  close,
})
</script>
