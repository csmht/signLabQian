<template>
  <div>
    <div class="flex items-center justify-between mb-2">
      <div>
        <label class="block text-sm font-medium text-slate-700">表格配置与答案</label>
        <p class="text-xs text-slate-500">定义表头并填写参考答案（可选）</p>
      </div>
      <div class="flex gap-2">
        <Button label="添加行" icon="pi pi-plus" size="small" outlined @click="addRow" />
        <Button label="添加列" icon="pi pi-plus" size="small" outlined @click="addColumn" />
        <Button label="预览" icon="pi pi-eye" size="small" outlined @click="showPreview = true" />
      </div>
    </div>

    <!-- vxe-table -->
    <div class="border border-slate-200 rounded overflow-hidden">
      <vxe-table border="inner" :data="tableData" :row-config="{ keyField: '_id', isHover: true }"
        :row-class-name="rowClassName" :column-config="{ resizable: true }">
        <!-- 行名列 -->
        <vxe-column title="行\列" width="140">
          <template #default="{ row }">
            <template v-if="row._isTol">
              <span class="text-xs text-amber-600 font-medium">列误差%</span>
            </template>
            <div v-else class="flex items-center gap-0.5">
              <span class="text-xs text-slate-500 shrink-0">{{ row._index + 1 }}.</span>
              <vxe-input v-model="rowHeaders[row._index]" placeholder="行名" size="mini" 
                @input="syncData" />
              <Button icon="pi pi-trash" severity="danger" text size="small" @click="removeRow(row._index)"
                v-tooltip.top="'删除行'" />
            </div>
          </template>
        </vxe-column>

        <!-- 动态数据列 -->
        <vxe-column v-for="(_, colIndex) in columnHeaders" :key="colIndex" :min-width="80">
          <template #header>
            <div class="flex items-center gap-0.5 w-full py-0.5">
              <vxe-input v-model="columnHeaders[colIndex]" placeholder="列名" size="mini" 
                @input="syncData" />
              <Button icon="pi pi-trash" severity="danger" text size="small" @click="removeColumn(colIndex)"
                v-tooltip.top="'删除列'" />
            </div>
          </template>
          <template #default="{ row }">
            <template v-if="row._isTol">
              <vxe-number-input v-model="columnTolerances[colIndex]" placeholder="列误差" :min="0" size="mini"
                 @input="syncData" />
            </template>
            <div v-else class="flex flex-col gap-0.5 w-full">
              <vxe-input v-model="cellAnswers[getCellKey(row._index, colIndex)]" placeholder="参考答案" size="mini" style="width: 100%"
                @input="syncData" />
              <vxe-number-input v-model="cellTolerances[getCellKey(row._index, colIndex)]" placeholder="误差%" :min="0" style="width: 100%"
                size="mini" @input="syncData" />
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <!-- 空状态 -->
    <div v-if="rowHeaders.length === 0 || columnHeaders.length === 0" class="text-center py-8 bg-blue-50 rounded mt-4">
      <i class="pi pi-table text-blue-500 text-3xl mb-2"></i>
      <p class="text-sm text-blue-700">点击"添加行"和"添加列"开始创建表格</p>
    </div>

    <!-- 重复名称警告 -->
    <div v-if="duplicateRows.length > 0 || duplicateCols.length > 0"
      class="mt-3 p-3 bg-red-50 rounded border border-red-200">
      <p class="text-xs text-red-700">
        <i class="pi pi-exclamation-triangle mr-1"></i>
        <strong>名称重复：</strong>
      </p>
      <ul class="text-xs text-red-600 mt-1 space-y-1 ml-4">
        <li v-for="name in duplicateRows" :key="'dr-' + name">行名"{{ name }}"重复，行名必须唯一</li>
        <li v-for="name in duplicateCols" :key="'dc-' + name">列名"{{ name }}"重复，列名必须唯一</li>
      </ul>
    </div>

    <!-- 提示信息 -->
    <div v-if="duplicateRows.length === 0 && duplicateCols.length === 0"
      class="mt-4 p-3 bg-amber-50 rounded border border-amber-200">
      <p class="text-xs text-amber-800">
        <i class="pi pi-info-circle mr-1"></i>
        <strong>提示：</strong>
      </p>
      <ul class="text-xs text-amber-700 mt-1 space-y-1 ml-4">
        <li>点击表格中的"列名"或"行名"可以直接编辑表头</li>
        <li>行名和列名必须唯一，不可重复</li>
        <li>在单元格中填写参考答案（可选），用于教师判分时参考</li>
        <li>误差优先级：单元格级 > 列级 > 步骤级，留空则使用更低优先级</li>
      </ul>
    </div>

    <!-- 预览对话框 -->
    <Dialog v-model:visible="showPreview" header="学生视角预览" :style="{ width: '90vw', maxWidth: '800px' }" modal>
      <div class="space-y-4">
        <p class="text-sm text-slate-600">以下是学生填写数据时将看到的表格样式：</p>

        <div class="border border-slate-200 rounded overflow-hidden">
          <vxe-table border="inner" :data="previewData">
            <vxe-column title="行\列" width="120">
              <template #default="{ row }">
                <span class="text-sm font-medium text-slate-700">{{ row.header || '(未命名)' }}</span>
              </template>
            </vxe-column>
            <vxe-column v-for="(col, ci) in columnHeaders" :key="ci" :title="col || '(未命名)'" :min-width="150">
              <template #default>
                <vxe-input disabled placeholder="在此输入数据" size="mini" />
              </template>
            </vxe-column>
          </vxe-table>
        </div>

        <div v-if="filledAnswerCount > 0" class="p-3 bg-green-50 rounded border border-green-200">
          <p class="text-xs text-green-800">
            <i class="pi pi-check-circle mr-1"></i>
            已填写 <strong>{{ filledAnswerCount }}</strong> 个参考答案，共 <strong>{{ totalCells }}</strong> 个单元格
          </p>
        </div>
      </div>

      <template #footer>
        <Button label="关闭" @click="showPreview = false" autofocus />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
// VXE Table
// import { VxeTable, VxeColumn } from 'vxe-table'
// import { VxeNumberInput,VxeInput, } from 'vxe-pc-ui'
const VxeTable = import('vxe-table').then(m => m.VxeTable)
const VxeColumn = import('vxe-table').then(m => m.VxeColumn)
const VxeInput = import('vxe-pc-ui').then(m => m.VxeInput)
const VxeNumberInput = import('vxe-pc-ui').then(m => m.VxeNumberInput)
// 定义模型
const rowHeadersStr = defineModel<string>('rowHeadersStr', { default: '' })
const columnHeadersStr = defineModel<string>('columnHeadersStr', { default: '' })
const cellAnswersStr = defineModel<string>('cellAnswersStr', { default: '' })
/** 单元格级误差 JSON: Record<string, number> ("rowIndex-columnIndex" → tolerance) */
const cellTolerancesStr = defineModel<string>('cellTolerancesStr', { default: '' })
/** 列级误差 JSON: [{columnIndex, tolerance}] */
const columnTolerancesStr = defineModel<string>('columnTolerancesStr', { default: '' })

// 重复名称检测
const duplicateRows = computed(() => {
  const names = rowHeaders.value.filter(h => h.trim())
  return names.filter((name, i) => names.indexOf(name) !== i)
})
const duplicateCols = computed(() => {
  const names = columnHeaders.value.filter(h => h.trim())
  return names.filter((name, i) => names.indexOf(name) !== i)
})

// 预览对话框状态
const showPreview = ref(false)

// 表头和答案数据
const rowHeaders = ref<string[]>([])
const columnHeaders = ref<string[]>([])
const cellAnswers = ref<Record<string, string>>({})
const cellTolerances = ref<Record<string, number | null>>({})
const columnTolerances = ref<(number | null)[]>([])

// 获取单元格的 key（内部使用索引）
const getCellKey = (rowIndex: number, colIndex: number) => `${rowIndex}-${colIndex}`

// vxe-table 行数据 — 依赖所有响应式数据以确保单元格更新时触发重渲染
const tableData = computed(() => {
  const _a = { ...cellAnswers.value }
  const _t = { ...cellTolerances.value }
  const _c = [...columnTolerances.value]
  const rows = rowHeaders.value.map((_, index) => ({
    _id: index + 1,
    _index: index,
    _isTol: false,
    _a,
    _t,
    _c,
  }))
  // 有列时在第一行插入列误差行
  if (columnHeaders.value.length > 0) {
    rows.unshift({ _id: 0, _index: -1, _isTol: true, _a, _t, _c })
  }
  return rows
})

const rowClassName = ({ row }: { row: { _isTol?: boolean } }) =>
  row._isTol ? 'bg-amber-50' : ''

// 预览数据
const previewData = computed(() =>
  rowHeaders.value.map((header, index) => ({ _id: index, header })),
)

// 添加行
const addRow = () => {
  rowHeaders.value.push(`行${rowHeaders.value.length + 1}`)
  syncData()
}

// 删除行
const removeRow = (index: number) => {
  rowHeaders.value.splice(index, 1)
  Object.keys(cellAnswers.value).forEach(key => {
    if (key.startsWith(`${index}-`)) {
      delete cellAnswers.value[key]
    }
  })
  Object.keys(cellTolerances.value).forEach(key => {
    if (key.startsWith(`${index}-`)) {
      delete cellTolerances.value[key]
    }
  })
  syncData()
}

// 添加列
const addColumn = () => {
  columnHeaders.value.push(`列${columnHeaders.value.length + 1}`)
  columnTolerances.value.push(null)
  syncData()
}

// 删除列
const removeColumn = (index: number) => {
  columnHeaders.value.splice(index, 1)
  columnTolerances.value.splice(index, 1)
  Object.keys(cellAnswers.value).forEach(key => {
    const parts = key.split('-')
    const colIndex = parts[1] ? parseInt(parts[1]) : -1
    if (colIndex === index) {
      delete cellAnswers.value[key]
    }
  })
  Object.keys(cellTolerances.value).forEach(key => {
    const parts = key.split('-')
    const colIndex = parts[1] ? parseInt(parts[1]) : -1
    if (colIndex === index) {
      delete cellTolerances.value[key]
    }
  })
  syncData()
}

// 同步数据到字符串模型
const syncData = () => {
  rowHeadersStr.value = rowHeaders.value.join(',')
  columnHeadersStr.value = columnHeaders.value.join(',')

  const answers: Record<string, string> = {}
  const cellTols: Record<string, number> = {}
  Object.entries(cellAnswers.value).forEach(([key, value]) => {
    if (!value?.trim()) return
    const parts = key.split('-')
    const ri = Number(parts[0])
    const ci = Number(parts[1])
    if (isNaN(ri) || isNaN(ci)) return
    if (!rowHeaders.value[ri]?.trim() || !columnHeaders.value[ci]?.trim()) return
    answers[key] = value
    const tol = cellTolerances.value[key]
    if (tol != null) cellTols[key] = tol
  })
  cellAnswersStr.value = JSON.stringify(answers)
  cellTolerancesStr.value = Object.keys(cellTols).length > 0 ? JSON.stringify(cellTols) : ''

  const colTols: { columnIndex: number; tolerance: number }[] = []
  columnTolerances.value.forEach((tol, colIndex) => {
    if (tol != null && columnHeaders.value[colIndex]?.trim()) {
      colTols.push({ columnIndex: colIndex, tolerance: tol })
    }
  })
  columnTolerancesStr.value = colTols.length > 0 ? JSON.stringify(colTols) : ''
}

// 从字符串初始化数据
const initFromStrings = () => {
  rowHeaders.value = rowHeadersStr.value ? rowHeadersStr.value.split(',') : []
  columnHeaders.value = columnHeadersStr.value ? columnHeadersStr.value.split(',') : []

  const parsedColTols: Record<number, number> = {}
  if (columnTolerancesStr.value) {
    try {
      const arr = JSON.parse(columnTolerancesStr.value) as { columnIndex: number; tolerance: number }[]
      for (const item of arr) {
        parsedColTols[item.columnIndex] = item.tolerance
      }
    } catch { /* ignore */ }
  }
  columnTolerances.value = columnHeaders.value.map((_, colIndex) => parsedColTols[colIndex] ?? null)

  cellAnswers.value = {}
  cellTolerances.value = {}

  const parsedCellTols: Record<string, number> = {}
  if (cellTolerancesStr.value) {
    try {
      Object.assign(parsedCellTols, JSON.parse(cellTolerancesStr.value))
    } catch { /* ignore */ }
  }

  if (cellAnswersStr.value) {
    try {
      const answers = JSON.parse(cellAnswersStr.value) as Record<string, string>
      Object.entries(answers).forEach(([key, value]) => {
        cellAnswers.value[key] = value
        if (parsedCellTols[key] != null) {
          cellTolerances.value[key] = parsedCellTols[key]
        }
      })
    } catch { /* ignore */ }
  }
}

watch(
  [() => rowHeadersStr.value, () => columnHeadersStr.value, () => cellAnswersStr.value, () => cellTolerancesStr.value, () => columnTolerancesStr.value],
  () => {
    initFromStrings()
  },
  { immediate: true },
)

const totalCells = computed(() => rowHeaders.value.length * columnHeaders.value.length)
const filledAnswerCount = computed(() => {
  return Object.values(cellAnswers.value).filter(v => v && v.trim()).length
})
</script>

<style scoped>
:deep(.vxe-body--column),
:deep(.vxe-header--column) {
  height: auto !important;
}
:deep(.vxe-number-input--side-control) {
  display: none !important;
}
</style>
