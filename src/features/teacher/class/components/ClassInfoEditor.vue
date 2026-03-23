<template>
  <div class="mb-4 flex items-center gap-4">
    <label class="text-sm font-medium text-slate-700 whitespace-nowrap">班级名称</label>
    <InputText
      v-model="className"
      class="flex-1 max-w-md"
      placeholder="请输入班级名称"
    />
    <Button
      label="保存"
      icon="pi pi-check"
      :loading="isPending"
      @click="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import { useUpdateClass } from '@/features/teacher/class/hooks/useMutateClass'
import { useGlobalTabManager } from '@/features/teacher/shared/composables/useTabManager'

const props = defineProps<{
  classCode: string
  initialClassName: string
}>()

const route = useRoute()
const router = useRouter()
const toast = useToast()
const tabManager = useGlobalTabManager()

const className = ref(props.initialClassName)

const { mutateAsync: updateClass, isPending } = useUpdateClass()

// 监听初始值变化
watch(() => props.initialClassName, (newVal) => {
  className.value = newVal
})

const handleSave = async () => {
  if (!className.value.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '班级名称不能为空', life: 3000 })
    return
  }

  const oldKey = route.fullPath

  await updateClass({
    path: { classCode: props.classCode },
    body: { className: className.value },
  })

  // 更新 URL query 参数中的 tabbarName
  const newQuery = { ...route.query, tabbarName: className.value }
  router.replace({ query: newQuery })

  // 更新 Tab 的 key 和标题
  const newKey = tabManager.generateTabKey(route.path, newQuery as Record<string, string>)
  tabManager.updateTabKeyAndTitle(oldKey, newKey, className.value)

  toast.add({ severity: 'success', summary: '成功', detail: '班级名称已更新', life: 3000 })
}
</script>
