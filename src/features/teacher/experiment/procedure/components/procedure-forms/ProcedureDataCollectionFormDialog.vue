<template>
  <Dialog
    v-model:visible="visible"
    :header="dialogTitle"
    modal
    :draggable="false"
    :style="{ width: '90vw', maxWidth: '1200px' }"
  >
    <form @submit.prevent="handleSubmit">
      <div class="mb-4 flex flex-col gap-3">
        <!-- 步骤描述 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            步骤描述 <span class="text-red-500">*</span>
          </label>
          <Textarea v-model="formData.remark" rows="3" class="w-full" placeholder="请输入步骤描述" />
        </div>

        <!-- 分数占比 -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            分数占比(%) <span class="text-red-500">*</span>
          </label>
          <InputNumber v-model="formData.proportion" :min="DEFAULT_VALUES.MIN_PROPORTION"
            :max="DEFAULT_VALUES.MAX_PROPORTION" class="w-full" placeholder="请输入分数占比" />
        </div>

        <!-- 可跳过 -->
        <div>
          <div class="flex items-center gap-2">
            <Checkbox v-model="formData.isSkip" binary />
            <label class="text-sm font-medium text-slate-700">允许学生跳过此步骤</label>
          </div>
        </div>

        <!-- 时间配置 -->
        <ProcedureTimeConfig v-model:offset-minutes="formData.offsetMinutes"
          v-model:duration-minutes="formData.durationMinutes" />

        <!-- 数据收集配置 -->
        <ProcedureDataCollectionForm
          v-model:data-type="formData.dataType"
          v-model:data-fields-json="formData.dataFieldsJson"
          v-model:tolerances-json="formData.tolerancesJson"
          v-model:table-row-headers-str="formData.tableRowHeadersStr"
          v-model:table-column-headers-str="formData.tableColumnHeadersStr"
          v-model:table-cell-answers-str="formData.tableCellAnswersStr"
          v-model:table-cell-tolerances-str="formData.tableCellTolerancesStr"
          v-model:table-column-tolerances-str="formData.tableColumnTolerancesStr"
        />

        <!-- 附加选项 -->
        <div class="border-t border-slate-200 pt-3">
          <h3 class="text-sm font-medium text-slate-700 mb-3">附加选项</h3>

          <!-- 误差范围（步骤级） -->
          <div class="mb-3">
            <label class="mb-2 block text-sm font-medium text-slate-700">
              步骤级误差（可选）
            </label>
            <InputNumber
              v-model="formData.tolerance"
              :min="0"
              :minFractionDigits="0"
              :maxFractionDigits="10"
              class="w-full"
              placeholder="所有字段/单元格的默认相对误差百分比"
            />
            <p class="text-xs text-slate-500 mt-1">
              <i class="pi pi-info-circle mr-1"></i>
              步骤级误差是最低优先级。字段/单元格级、列级误差优先。如：10 表示±10%
            </p>
          </div>

          <!-- 提交要求 -->
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <Checkbox v-model="formData.needPhoto" binary input-id="needPhoto" />
              <label for="needPhoto" class="text-sm text-slate-700">要求学生提交照片</label>
            </div>
            <div class="flex items-center gap-2">
              <Checkbox v-model="formData.needDoc" binary input-id="needDoc" />
              <label for="needDoc" class="text-sm text-slate-700">要求学生提交文档</label>
            </div>
          </div>
        </div>
      </div>
    </form>

    <template #footer>
      <Button label="取消" severity="secondary" @click="handleCancel" />
      <Button :label="isEditing ? '更新' : '添加'" @click="handleSubmit" :loading="mutation.isPending.value" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useCreateDataCollectionProcedure, useUpdateDataCollectionProcedure, useInsertDataCollectionProcedure } from '@/features/teacher/experiment/procedure/hooks'
import { PROCEDURE_TYPE, DEFAULT_VALUES } from '@/features/teacher/experiment/procedure/constants'
import { parseJson } from '@/features/teacher/experiment/procedure/utils'
import type { BaseProcedureFields } from '@/features/teacher/experiment/procedure/types'
import type { TeacherProcedureDetailResponse } from '@/core/api/generated'
import ProcedureDataCollectionForm from './ProcedureDataCollectionForm.vue'
import ProcedureTimeConfig from './ProcedureTimeConfig.vue'

interface Props {
  experimentId: number
}
interface Emits {
  (e: 'refresh'): void
}
const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const visible = ref<boolean>(false)
const toast = useToast()
const createMutation = useCreateDataCollectionProcedure()
const updateMutation = useUpdateDataCollectionProcedure()
const insertMutation = useInsertDataCollectionProcedure()

// 是否为编辑模式
const isEditing = ref(false)
// 是否为插入模式
const isInserting = ref(false)
const editingProcedureId = ref<number | null>(null)
// 插入位置
const afterNumber = ref<number>(0)

// 当前使用的 mutation
const mutation = computed(() => {
  if (isEditing.value) return updateMutation
  if (isInserting.value) return insertMutation
  return createMutation
})

// 对话框标题
const dialogTitle = computed(() => {
  if (isEditing.value) return '编辑数据收集步骤'
  if (isInserting.value) return `插入数据收集步骤 (在第 ${afterNumber.value} 步后)`
  return '添加数据收集步骤'
})

interface FormData extends BaseProcedureFields {
  dataType: number | null
  dataFieldsJson: string
  tolerancesJson: string
  tableRowHeadersStr: string
  tableColumnHeadersStr: string
  tableCellAnswersStr: string
  tableCellTolerancesStr: string
  tableColumnTolerancesStr: string
  tolerance: number | null
  needPhoto: boolean
  needDoc: boolean
}

const EMPTY_FORM: FormData = {
  type: PROCEDURE_TYPE.DATA_COLLECTION,
  remark: '',
  proportion: DEFAULT_VALUES.PROPORTION,
  isSkip: false,
  offsetMinutes: DEFAULT_VALUES.OFFSET_MINUTES,
  durationMinutes: DEFAULT_VALUES.DURATION_MINUTES,
  dataType: null,
  dataFieldsJson: '',
  tolerancesJson: '',
  tableRowHeadersStr: '',
  tableColumnHeadersStr: '',
  tableCellAnswersStr: '',
  tableCellTolerancesStr: '',
  tableColumnTolerancesStr: '',
  tolerance: null,
  needPhoto: false,
  needDoc: false,
}

const formData = ref<FormData>({ ...EMPTY_FORM })

const resetForm = () => {
  formData.value = { ...EMPTY_FORM }
  isEditing.value = false
  isInserting.value = false
  editingProcedureId.value = null
  afterNumber.value = 0
}

// 打开添加对话框
function open() {
  resetForm()
  visible.value = true
}

// 打开编辑对话框
function openEdit(procedure: TeacherProcedureDetailResponse) {
  resetForm()
  isEditing.value = true
  editingProcedureId.value = procedure.id ?? null

  let dataFieldsJson = ''
  let tolerancesJson = ''
  let tableRowHeadersStr = ''
  let tableColumnHeadersStr = ''
  let tableCellAnswersStr = ''
  let tableCellTolerancesStr = ''
  let tableColumnTolerancesStr = ''

  if (procedure.dataCollectionType === 1 && procedure.fillBlankRemark?.fillBlanks) {
    const record: Record<string, string> = {}
    const tols: Record<string, number> = {}
    for (const field of procedure.fillBlankRemark.fillBlanks) {
      if (field.fieldName) {
        record[field.fieldName] = field.value ?? ''
        if (field.tolerance != null) {
          tols[field.fieldName] = field.tolerance
        }
      }
    }
    dataFieldsJson = JSON.stringify(record, null, 2)
    tolerancesJson = Object.keys(tols).length > 0 ? JSON.stringify(tols, null, 2) : ''
  } else if (procedure.dataCollectionType === 2 && procedure.tableRemark) {
    const tr = procedure.tableRemark
    tableRowHeadersStr = (tr.tableRowHeaders ?? []).join(',')
    tableColumnHeadersStr = (tr.tableColumnHeaders ?? []).join(',')
    const answers: Record<string, string> = {}
    const cellTols: Record<string, number> = {}
    for (const cell of tr.tableCellAnswers ?? []) {
      // 使用 rowIndex + columnIndex 构建 "rowIndex-columnIndex" key
      if (cell.rowIndex != null && cell.columnIndex != null) {
        const key = `${cell.rowIndex}-${cell.columnIndex}`
        answers[key] = cell.value ?? ''
        if (cell.tolerance != null) {
          cellTols[key] = cell.tolerance
        }
      }
    }
    tableCellAnswersStr = JSON.stringify(answers)
    tableCellTolerancesStr = Object.keys(cellTols).length > 0 ? JSON.stringify(cellTols) : ''

    const colTols = tr.columnTolerances ?? []
    const colTolArr = colTols
      .filter(c => c.columnIndex != null && c.tolerance != null)
      .map(c => ({ columnIndex: c.columnIndex!, tolerance: c.tolerance! }))
    tableColumnTolerancesStr = colTolArr.length > 0 ? JSON.stringify(colTolArr) : ''
  }

  formData.value = {
    type: PROCEDURE_TYPE.DATA_COLLECTION,
    remark: procedure.remark ?? '',
    proportion: procedure.proportion ?? DEFAULT_VALUES.PROPORTION,
    isSkip: procedure.isSkip ?? false,
    offsetMinutes: procedure.offsetMinutes ?? DEFAULT_VALUES.OFFSET_MINUTES,
    durationMinutes: procedure.durationMinutes ?? DEFAULT_VALUES.DURATION_MINUTES,
    dataType: procedure.dataCollectionType ?? null,
    dataFieldsJson,
    tolerancesJson,
    tableRowHeadersStr,
    tableColumnHeadersStr,
    tableCellAnswersStr,
    tableCellTolerancesStr,
    tableColumnTolerancesStr,
    tolerance: procedure.tolerance ?? null,
    needPhoto: procedure.dataNeedPhoto ?? false,
    needDoc: procedure.dataNeedDoc ?? false,
  }

  visible.value = true
}

// 打开插入对话框
function openInsert(after: number) {
  resetForm()
  isInserting.value = true
  afterNumber.value = after
  visible.value = true
}

const handleSubmit = async () => {
  // 基础验证
  if (!formData.value.remark.trim()) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请输入步骤描述', life: 3000 })
    return
  }

  if (!formData.value.dataType) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择数据类型', life: 3000 })
    return
  }

  const needUpload = formData.value.needPhoto || formData.value.needDoc
  const isUploadOnly = formData.value.dataType === 3

  if (isUploadOnly && !needUpload) {
    toast.add({ severity: 'warn', summary: '提示', detail: '请选择要求学生提交照片或文档', life: 3000 })
    return
  }

  if (!needUpload && !isUploadOnly) {
    if (formData.value.dataType === 1 && !formData.value.dataFieldsJson.trim()) {
      toast.add({ severity: 'warn', summary: '提示', detail: '请输入关键数据字段', life: 3000 })
      return
    }
    if (formData.value.dataType === 2 && (!formData.value.tableRowHeadersStr.trim() || !formData.value.tableColumnHeadersStr.trim())) {
      toast.add({ severity: 'warn', summary: '提示', detail: '请输入表格行列头', life: 3000 })
      return
    }
    if (formData.value.dataType === 2) {
      const rowNames = formData.value.tableRowHeadersStr.split(',').map(h => h.trim()).filter(Boolean)
      const colNames = formData.value.tableColumnHeadersStr.split(',').map(h => h.trim()).filter(Boolean)
      const dupRows = rowNames.filter((name, i) => rowNames.indexOf(name) !== i)
      const dupCols = colNames.filter((name, i) => colNames.indexOf(name) !== i)
      if (dupRows.length > 0 || dupCols.length > 0) {
        const details: string[] = []
        if (dupRows.length > 0) details.push(`行名"${[...new Set(dupRows)].join('、')}"重复`)
        if (dupCols.length > 0) details.push(`列名"${[...new Set(dupCols)].join('、')}"重复`)
        toast.add({ severity: 'warn', summary: '提示', detail: details.join('，') + '，名称必须唯一', life: 3000 })
        return
      }
    }
  }

  const body: Record<string, unknown> = {
    remark: formData.value.remark,
    proportion: formData.value.proportion,
    isSkip: formData.value.isSkip,
    offsetMinutes: formData.value.offsetMinutes,
    durationMinutes: formData.value.durationMinutes,
    dataType: formData.value.dataType,
  }

  if (formData.value.dataType === 1) {
    const dataFieldsRecord = parseJson(formData.value.dataFieldsJson)
    const tolerances = formData.value.tolerancesJson ? parseJson(formData.value.tolerancesJson) : {}
    body.dataFields = Object.entries(dataFieldsRecord).map(([fieldName, value]) => {
      const field: Record<string, unknown> = { fieldName, value: String(value) }
      if (tolerances[fieldName] != null) {
        field.tolerance = Number(tolerances[fieldName])
      }
      return field
    })
  } else if (formData.value.dataType === 2) {
    body.tableRowHeaders = formData.value.tableRowHeadersStr ? formData.value.tableRowHeadersStr.split(',') : []
    body.tableColumnHeaders = formData.value.tableColumnHeadersStr ? formData.value.tableColumnHeadersStr.split(',') : []
    const cellAnswersRecord = parseJson(formData.value.tableCellAnswersStr || '{}')
    const cellTols = formData.value.tableCellTolerancesStr ? parseJson(formData.value.tableCellTolerancesStr) : {}
    body.tableCellAnswers = Object.entries(cellAnswersRecord).map(([key, value]) => {
      const parts = key.split('-')
      const rowIndex = Number(parts[0])
      const columnIndex = Number(parts[1])
      const cell: Record<string, unknown> = { rowIndex, columnIndex, value: String(value) }
      if (cellTols[key] != null) {
        cell.tolerance = Number(cellTols[key])
      }
      return cell
    })
    // 列级误差（格式已经是 [{columnIndex, tolerance}]）
    if (formData.value.tableColumnTolerancesStr) {
      try {
        body.tableColumnTolerances = JSON.parse(formData.value.tableColumnTolerancesStr)
      } catch { /* ignore */ }
    }
  }

  // 步骤级误差
  if (formData.value.tolerance !== null) {
    body.tolerance = formData.value.tolerance
  }
  if (formData.value.needPhoto) {
    body.needPhoto = true
  }
  if (formData.value.needDoc) {
    body.needDoc = true
  }

  if (isEditing.value) {
    await updateMutation.mutateAsync({
      body: {
        id: editingProcedureId.value!,
        ...body,
      },
    })
    toast.add({ severity: 'success', summary: '成功', detail: '步骤更新成功', life: 3000 })
  } else if (isInserting.value) {
    await insertMutation.mutateAsync({
      body: {
        ...body,
        experimentId: props.experimentId,
        afterNumber: afterNumber.value,
      },
    })
    toast.add({ severity: 'success', summary: '成功', detail: '步骤插入成功', life: 3000 })
  } else {
    await createMutation.mutateAsync({
      body: {
        ...body,
        experimentId: props.experimentId,
      },
    })
    toast.add({ severity: 'success', summary: '成功', detail: '步骤添加成功', life: 3000 })
  }

  visible.value = false
  resetForm()
  emit('refresh')
}

function handleCancel() {
  visible.value = false
  resetForm()
}

defineExpose({
  open,
  openEdit,
  openInsert,
  handleCancel,
})
</script>
