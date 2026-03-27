<template>
  <div class="max-w-2xl mx-auto space-y-4">
    <form @submit.prevent="handleSubmit">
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

      <!-- 提交按钮 -->
      <div class="flex justify-end gap-2 mt-6">
        <Button
          :label="isEdit ? '更新' : '创建'"
          type="submit"
          :loading="isSubmitting"
        />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue"
import type { CreateTopicRequest, UpdateTopicRequest, TopicDetailResponse } from "@/core/api/generated"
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

interface Props {
  topic?: TopicDetailResponse
}

interface Emits {
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEdit = computed(() => !!props.topic?.id)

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

const isSubmitting = computed(() => createMutation.isPending.value || updateMutation.isPending.value)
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
  formData.value = topicState.formData
  choiceList.value = topicState.choiceList
  selectedChoices.value = topicState.selectedChoices
  selectedSubjectTags.value = topicState.tagGroups.subject
  selectedDifficultyTags.value = topicState.tagGroups.difficulty
  selectedCustomTags.value = topicState.tagGroups.custom
  resetDraftTagNames()
  syncChoiceSignature()
  suspendChoiceReset = false
}

// 重置表单
const resetForm = () => {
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
}

// 监听 props 变化，编辑模式下填充表单
watch(() => props.topic, (newTopic) => {
  if (newTopic) {
    try {
      applyTopicFormState(buildTopicFormState(newTopic))
    } catch (error) {
      resetForm()
      toast.error(error instanceof Error ? error.message : '题目答案格式错误')
    }
  } else {
    resetForm()
  }
}, { immediate: true })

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

// 根据 tagId 获取标签名称
function getTagNameById(tagId: number): string {
  const tag = tags.value?.find(t => t.id === tagId)
  return tag?.tagName || `标签${tagId}`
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
    // 新增
    await createMutation.mutateAsync(formData.value as CreateTopicRequest)
    toast.success("题目创建成功")
  } else {
    // 编辑
    await updateMutation.mutateAsync({
      id: props.topic!.id!,
      ...formData.value,
    } as UpdateTopicRequest)
    toast.success("题目更新成功")
  }

  emit("success")
}

// 监听类型变化，重置选项和答案
watch(() => formData.value.type, () => {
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
</script>
