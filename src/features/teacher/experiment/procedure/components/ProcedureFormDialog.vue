<template>
  <div>
    <!-- 视频步骤对话框 -->
    <ProcedureVideoFormDialog
      ref="videoDialogRef"
      v-if="procedureType === PROCEDURE_TYPE.VIDEO"
      :experiment-id="experimentId"
      @refresh="emit('refresh')"
    />

    <!-- 数据收集步骤对话框 -->
    <ProcedureDataCollectionFormDialog
      ref="dataCollectionDialogRef"
      v-if="procedureType === PROCEDURE_TYPE.DATA_COLLECTION"
      :experiment-id="experimentId"
      @refresh="emit('refresh')"
    />

    <!-- 题库答题步骤对话框 -->
    <ProcedureTopicFormDialog
      ref="topicDialogRef"
      v-if="procedureType === PROCEDURE_TYPE.TOPIC"
      :experiment-id="experimentId"
      @refresh="emit('refresh')"
    />

    <!-- 步骤类型选择对框 -->
    <Dialog
      v-else
      v-model:visible="typeSelectVisible"
      header="添加实验步骤"
      modal
      :draggable="false"
      :style="{ maxWidth: '96vw' }"
    >
      <div class="flex flex-col gap-3">
        <label class="block text-sm font-medium text-slate-700">
          选择步骤类型 <span class="text-red-500">*</span>
        </label>
        <div class="grid grid-cols-1 gap-3">
          <div
            v-for="option in PROCEDURE_TYPE_OPTIONS"
            :key="option.value"
            class="cursor-pointer rounded-lg border-2 border-slate-200 p-4 transition-all hover:border-blue-500 hover:bg-blue-50"
            @click="handleSelectType(option.value)"
          >
            <div class="flex items-center gap-3">
              <i :class="option.icon" class="text-2xl text-blue-600"></i>
              <div class="flex-1">
                <h3 class="text-base font-semibold text-slate-900">{{ option.label }}</h3>
                <p class="text-sm text-slate-600">{{ option.description }}</p>
              </div>
              <i class="pi pi-chevron-right text-slate-400"></i>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="取消" severity="secondary" @click="handleCancel" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import { PROCEDURE_TYPE_OPTIONS, PROCEDURE_TYPE } from '@/features/teacher/experiment/procedure/constants'
import { useQueryProcedureById } from '@/features/teacher/experiment/procedure/hooks'
import ProcedureVideoFormDialog from './procedure-forms/ProcedureVideoFormDialog.vue'
import ProcedureDataCollectionFormDialog from './procedure-forms/ProcedureDataCollectionFormDialog.vue'
import ProcedureTopicFormDialog from './procedure-forms/ProcedureTopicFormDialog.vue'
import type { TeacherProcedureDetailResponse } from '@/core/api/generated'

interface Props {
  experimentId: number
}

interface Emits {
  (e: 'refresh'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const toast = useToast()

// 类型定义
type ProcedureType = (typeof PROCEDURE_TYPE)[keyof typeof PROCEDURE_TYPE]

// 步骤类型
const procedureType = ref<ProcedureType>()

// 各个子对话框的 ref
const videoDialogRef = ref<InstanceType<typeof ProcedureVideoFormDialog>>()
const dataCollectionDialogRef = ref<InstanceType<typeof ProcedureDataCollectionFormDialog>>()
const topicDialogRef = ref<InstanceType<typeof ProcedureTopicFormDialog>>()

// 类型选择对话框的可见性
const typeSelectVisible = ref(false)
const editingProcedureId = ref<number>()
const editingProcedureType = ref<number>()

const procedureDetailQuery = useQueryProcedureById(editingProcedureId, editingProcedureType)

// 打开添加对话框
function open() {
  procedureType.value = undefined
  typeSelectVisible.value = true
}

async function openProcedureEditor(procedure: TeacherProcedureDetailResponse) {
  // 根据步骤类型打开对应的对话框
  const type = procedure.type

  if (type === PROCEDURE_TYPE.VIDEO) {
    procedureType.value = PROCEDURE_TYPE.VIDEO
    await nextTick()
    videoDialogRef.value?.openEdit(procedure)
  } else if (type === PROCEDURE_TYPE.DATA_COLLECTION) {
    procedureType.value = PROCEDURE_TYPE.DATA_COLLECTION
    await nextTick()
    dataCollectionDialogRef.value?.openEdit(procedure)
  } else if (type === PROCEDURE_TYPE.TOPIC) {
    procedureType.value = PROCEDURE_TYPE.TOPIC
    await nextTick()
    topicDialogRef.value?.openEdit(procedure)
  }
}

// 打开编辑对话框
async function openEdit(procedure: TeacherProcedureDetailResponse) {
  if (!procedure.id) {
    return
  }

  editingProcedureId.value = procedure.id
  editingProcedureType.value = procedure.type

  try {
    const { data } = await procedureDetailQuery.refetch()
    await openProcedureEditor(data ?? procedure)
  } catch {
    toast.add({
      severity: 'error',
      summary: '加载失败',
      detail: '步骤详情获取失败，请稍后重试',
      life: 3000,
    })
  }
}

// 打开插入对话框
function openInsert(afterNumber: number) {
  procedureType.value = undefined
  typeSelectVisible.value = true
  // 存储 afterNumber，在选择类型后使用
  pendingAfterNumber.value = afterNumber
}

// 待插入的位置
const pendingAfterNumber = ref<number>(0)

// 选择步骤类型
function handleSelectType(type: ProcedureType) {
  procedureType.value = type
  typeSelectVisible.value = false
  const afterNumber = pendingAfterNumber.value
  pendingAfterNumber.value = 0

  // 延迟一帧，确保子组件已经渲染
  setTimeout(() => {
    if (type === PROCEDURE_TYPE.VIDEO) {
      if (afterNumber > 0) {
        videoDialogRef.value?.openInsert(afterNumber)
      } else {
        videoDialogRef.value?.open()
      }
    } else if (type === PROCEDURE_TYPE.DATA_COLLECTION) {
      if (afterNumber > 0) {
        dataCollectionDialogRef.value?.openInsert(afterNumber)
      } else {
        dataCollectionDialogRef.value?.open()
      }
    } else if (type === PROCEDURE_TYPE.TOPIC) {
      if (afterNumber > 0) {
        topicDialogRef.value?.openInsert(afterNumber)
      } else {
        topicDialogRef.value?.open()
      }
    }
  }, 0)
}

// 取消 - 关闭所有对话框
function handleCancel() {
  typeSelectVisible.value = false
  procedureType.value = undefined
}

defineExpose({
  open,
  openEdit,
  openInsert,
})
</script>
