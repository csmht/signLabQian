<template>
  <div>
    <label class="mb-2 block text-sm font-medium text-slate-700">关键数据字段</label>
    <p class="text-xs text-slate-500 mb-2">定义数据名称和对应的正确答案，用于自动判分</p>

    <Tabs v-model:value="activeTab">
      <TabList>
        <Tab value="interactive">交互式输入</Tab>
        <Tab value="json">JSON 编辑器</Tab>
      </TabList>
      <TabPanels>
        <!-- 交互式输入 -->
        <TabPanel value="interactive">
          <div class="space-y-2">
            <!-- 表头 -->
            <div v-if="dataFieldsList.length > 0" class="flex items-center gap-2 text-xs text-slate-500 px-1">
              <span class="flex-1">数据名称</span>
              <span class="flex-1">正确答案</span>
              <span class="w-24">误差(%)</span>
              <span class="w-10"></span>
            </div>
            <!-- 数据字段列表 -->
            <div
              v-for="(field, index) in dataFieldsList"
              :key="index"
              class="flex items-center gap-2"
            >
              <InputText
                v-model="field.name"
                placeholder="数据名称（如：温度）"
                class="flex-1"
                @input="syncToJson"
              />
              <InputText
                v-model="field.value"
                placeholder="正确答案（如：25）"
                class="flex-1"
                @input="syncToJson"
              />
              <InputNumber
                v-model="field.tolerance"
                placeholder="可选"
                :min="0"
                :minFractionDigits="0"
                :maxFractionDigits="10"
                class="w-24"
                @input="syncToJson"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                outlined
                @click="removeField(index)"
                :disabled="dataFieldsList.length === 0"
                v-tooltip.top="'删除'"
              />
            </div>

            <!-- 添加按钮 -->
            <Button
              label="添加数据字段"
              icon="pi pi-plus"
              severity="secondary"
              outlined
              class="w-full"
              @click="addField"
            />

            <!-- 提示信息 -->
            <p class="text-xs text-slate-500 mt-2">
              <i class="pi pi-info-circle mr-1"></i>
              误差为可选字段，留空则使用步骤级误差或精确匹配
            </p>
          </div>
        </TabPanel>

        <!-- JSON 编辑器 -->
        <TabPanel value="json">
          <Textarea
            v-model="dataFieldsJson"
            rows="8"
            class="w-full font-mono text-sm"
            :placeholder="JSON_FIELD_PLACEHOLDER"
            @input="syncFromJson"
          />
          <div v-if="jsonError" class="mt-2 text-xs text-red-500">
            <i class="pi pi-exclamation-triangle mr-1"></i>
            {{ jsonError }}
          </div>
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { JSON_FIELD_PLACEHOLDER } from '@/features/teacher/experiment/procedure/constants'

// 数据字段接口
interface DataField {
  name: string
  value: string
  tolerance: number | null
}

// 定义模型
const dataFieldsJson = defineModel<string>({ default: '' })
/** 字段级误差 JSON: Record<string, number> */
const tolerancesJson = defineModel<string>('tolerancesJson', { default: '' })

// Tab 状态
const activeTab = ref('interactive')

// 数据字段列表（交互式模式）
const dataFieldsList = ref<DataField[]>([])

// JSON 解析错误信息
const jsonError = ref('')

// 标记是否由 syncToJson 触发的内部变更，防止 watch 回写
let isInternalSync = false

// 添加数据字段
const addField = () => {
  dataFieldsList.value.push({ name: '', value: '', tolerance: null })
  syncToJson()
}

// 删除数据字段
const removeField = (index: number) => {
  dataFieldsList.value.splice(index, 1)
  syncToJson()
}

// 从列表同步到 JSON
const syncToJson = () => {
  isInternalSync = true
  const validFields = dataFieldsList.value.filter((field) => field.name && field.value)

  const obj: Record<string, string> = {}
  const tolerances: Record<string, number> = {}
  validFields.forEach((field) => {
    obj[field.name] = field.value
    if (field.tolerance != null) {
      tolerances[field.name] = field.tolerance
    }
  })

  dataFieldsJson.value = JSON.stringify(obj, null, 2)
  tolerancesJson.value = Object.keys(tolerances).length > 0
    ? JSON.stringify(tolerances, null, 2)
    : ''
  jsonError.value = ''
}

// 从 JSON 同步到列表
const syncFromJson = () => {
  try {
    const obj = JSON.parse(dataFieldsJson.value)
    const tolerances = tolerancesJson.value ? JSON.parse(tolerancesJson.value) : {}
    dataFieldsList.value = Object.entries(obj).map(([name, value]) => ({
      name,
      value: String(value),
      tolerance: tolerances[name] != null ? Number(tolerances[name]) : null,
    }))
    jsonError.value = ''
  } catch (e) {
    jsonError.value = 'JSON 格式错误，请检查语法'
  }
}

// 监听 dataFieldsJson 变化，自动同步到列表
watch(
  () => dataFieldsJson.value,
  (newValue) => {
    if (isInternalSync) {
      isInternalSync = false
      return
    }
    if (newValue) {
      syncFromJson()
    }
  },
  { immediate: true },
)
</script>
