<template>
  <div class="p-1">
    <!-- 实验列表 -->
    <ExperimentTable>
      <template #header>
        <div class="flex items-center justify-between">
          <h1 class="text-xl font-bold text-slate-900">实验模版管理</h1>
          <Button label="新建实验模版" icon="pi pi-plus" @click="navigateToExperimentCreate(router)" />
        </div>
      </template>
    </ExperimentTable>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  ExperimentTable,
} from '@/features/teacher/experiment'
import { navigateToExperimentCreate } from '@/features/teacher/shared'

const router = useRouter()

</script>
