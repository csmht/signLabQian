<template>
  <div>
    <label class="mb-2 block text-sm font-medium text-slate-700">
      {{ label }}
    </label>
    <div class="rounded-lg border border-slate-200 bg-white p-3">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex-1 min-w-0">
          <div v-if="selectedTagDetails.length > 0" class="flex flex-wrap gap-2">
            <Tag
              v-for="tag in selectedTagDetails"
              :key="tag.id"
              :value="tag.tagName"
              :severity="getTagSeverity(tag.type)"
            />
          </div>
          <p v-else class="text-sm text-slate-400">未选择标签</p>
        </div>
        <Button
          label="编辑标签"
          icon="pi pi-pencil"
          severity="secondary"
          outlined
          size="small"
          @click="dialogVisible = true"
        />
      </div>
    </div>

    <Dialog
      v-model:visible="dialogVisible"
      header="编辑标签"
      modal
      :style="{ width: '32rem' }"
    >
      <div class="space-y-5">
        <div v-if="isLoading" class="py-4 text-center text-sm text-slate-500">
          加载中...
        </div>
        <template v-else>
          <div>
            <InputText v-model="searchKeyword" placeholder="搜索标签名称" class="w-full" />
          </div>
          <div v-for="group in filteredTagGroups" :key="group.type">
            <p class="mb-2 text-sm font-medium text-slate-700">{{ group.label }}</p>
            <div v-if="group.options.length > 0" class="flex flex-wrap gap-2">
              <Button
                v-for="opt in group.options"
                :key="opt.value"
                :label="opt.label"
                size="small"
                :severity="localSelected.has(opt.value) ? undefined : 'secondary'"
                :outlined="!localSelected.has(opt.value)"
                @click="toggleTag(opt.value)"
              />
            </div>
            <p v-else class="text-xs text-slate-400">暂无匹配标签</p>
          </div>
        </template>
      </div>

      <template #footer>
        <Button label="取消" severity="secondary" @click="dialogVisible = false" />
        <Button label="确认" @click="handleConfirm" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getTagSeverity } from '@/features/teacher/topic/utils/tagHelpers'
import { TAG_TYPE, TAG_TYPE_MAP } from '@/features/teacher/topic/constants'
import { useDebouncedRef } from '@/core/utils/useDebouncedRef'
import type { Tag as TagType } from '@/core/api/generated'

const props = defineProps<{
  label?: string
  modelValue: number[]
  tags: TagType[] | undefined
  isLoading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number[]]
}>()

const dialogVisible = ref(false)
const localSelected = ref<Set<number>>(new Set())
const searchKeyword = ref('')
const debouncedSearchKeyword = useDebouncedRef(searchKeyword, 300)

const TAG_TYPES_TO_SHOW = [TAG_TYPE.SUBJECT, TAG_TYPE.DIFFICULTY, TAG_TYPE.CUSTOM] as const

const tagGroups = computed(() =>
  TAG_TYPES_TO_SHOW.map((type) => ({
    type,
    label: TAG_TYPE_MAP[type],
    options: (props.tags ?? [])
      .filter((t) => t.type === type)
      .map((t) => ({ label: t.tagName || '', value: t.id! })),
  })),
)

const filteredTagGroups = computed(() => {
  const kw = debouncedSearchKeyword.value.trim().toLowerCase()
  if (!kw) return tagGroups.value
  return tagGroups.value.map((group) => ({
    ...group,
    options: group.options.filter((opt) => opt.label.toLowerCase().includes(kw)),
  }))
})

const selectedTagDetails = computed(() => {
  if (!props.tags) return []
  return props.tags.filter((t) => props.modelValue.includes(t.id!))
})

function toggleTag(id: number) {
  if (localSelected.value.has(id)) {
    localSelected.value.delete(id)
  } else {
    localSelected.value.add(id)
  }
}

function handleConfirm() {
  emit('update:modelValue', [...localSelected.value])
  dialogVisible.value = false
}

watch(dialogVisible, (open) => {
  if (open) {
    localSelected.value = new Set(props.modelValue)
    searchKeyword.value = ''
  }
})
</script>
