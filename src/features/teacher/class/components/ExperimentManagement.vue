<template>
  <div>
    <!-- 操作栏 -->
    <div class="mb-4 flex justify-between items-center">
      <Button
        :icon="isAllExpanded ? 'pi pi-minus' : 'pi pi-plus'"
        :label="isAllExpanded ? '全部折叠' : '全部展开'"
        outlined
        severity="secondary"
        @click="toggleAllExpanded"
        :disabled="courseGroups.length === 0"
      />
      <Button label="绑定实验" icon="pi pi-plus" @click="openBindDialog" />
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="flex justify-center p-8">
      <ProgressSpinner />
    </div>

    <!-- 实验列表 -->
    <Accordion v-else v-model:value="expandedPanels" multiple>
      <AccordionPanel
        v-for="courseGroup in courseGroups"
        :key="courseGroup.courseId"
        :value="courseGroup.courseId"
      >
        <AccordionHeader>
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-2">
              <i class="pi pi-book text-slate-600"></i>
              <span class="font-semibold text-slate-900">{{ courseGroup.courseInfo?.courseName }}</span>
              <Tag :value="`${courseGroup.experiments.length} 个实验`" severity="secondary" />
            </div>
          </div>
        </AccordionHeader>
        <AccordionContent>
          <DataTable
            :value="courseGroup.experiments"
            :paginator="courseGroup.experiments.length > 5"
            :rows="5"
            :rows-per-page-options="[5, 10, 20]"
            :pt="{ header: { class: 'px-0!' } }"
          >
            <Column field="experimentName" header="实验名称" />
            <Column field="courseTime" header="上课时间" />
            <Column field="percentage" header="占比">
              <template #body="slotProps">
                {{ slotProps.data.percentage }}%
              </template>
            </Column>
            <Column header="操作">
              <template #body="slotProps">
                <div class="flex gap-2">
                  <Button
                    label="查看"
                    outlined
                    size="small"
                    @click="handleViewDetail(slotProps.data, courseGroup.courseId, courseGroup.courseInfo?.courseName)"
                  />
                  <Button
                    icon="pi pi-trash"
                    outlined
                    severity="danger"
                    size="small"
                    v-tooltip.top="'删除'"
                    :loading="isDeleting"
                    @click="confirmDelete(slotProps.data)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>

    <!-- 空状态 -->
    <div v-if="!isLoading && courseGroups.length === 0" class="text-center p-8 text-slate-500">
      暂无实验数据
    </div>

    <!-- 绑定实验对话框 -->
    <BindClassExperimentDialog ref="bindDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, toRef } from 'vue'
import { useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import Accordion from 'primevue/accordion'
import AccordionPanel from 'primevue/accordionpanel'
import AccordionHeader from 'primevue/accordionheader'
import AccordionContent from 'primevue/accordioncontent'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import ProgressSpinner from 'primevue/progressspinner'
import type { ExperimentDetailItem } from '@/core/api/generated'
import { useQueryClassExperimentsGroupedByCourse, toCourseGroups } from '@/features/teacher/class/hooks/useQueryClassExperimentsGroupedByCourse'
import { useUnbindExperiment } from '@/features/teacher/class/hooks/useMutateClassExperiment'
import BindClassExperimentDialog from '@/features/teacher/class-experiment/components/BindClassExperimentDialog.vue'

const props = defineProps<{
  classCode: string
  className: string
}>()

const router = useRouter()
const confirm = useConfirm()

const { query: experimentQuery } = useQueryClassExperimentsGroupedByCourse(toRef(props, 'classCode'))
const courseGroups = computed(() => toCourseGroups(experimentQuery.data.value))
const isLoading = computed(() => experimentQuery.isLoading.value)

const expandedPanels = ref<string[]>([])

const isAllExpanded = computed(() => {
  if (courseGroups.value.length === 0) return false
  return courseGroups.value.every((group) => expandedPanels.value.includes(group.courseId))
})

const toggleAllExpanded = () => {
  if (isAllExpanded.value) {
    expandedPanels.value = []
  } else {
    expandedPanels.value = courseGroups.value.map((group) => group.courseId)
  }
}

const deleteExperimentMutation = useUnbindExperiment()
const isDeleting = computed(() => deleteExperimentMutation.isPending.value)

const confirmDelete = (experiment: ExperimentDetailItem) => {
  const experimentId = experiment.experimentId
  if (!experimentId || !props.classCode) return

  confirm.require({
    message: `确定要删除实验"${experiment.experimentName}"吗？此操作不可撤销。`,
    header: '删除确认',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: '取消',
    acceptLabel: '删除',
    acceptClass: 'p-button-danger',
    accept: async () => {
      await deleteExperimentMutation.mutateAsync({
        path: { experimentId },
        body: [props.classCode],
      })
      experimentQuery.refetch()
    },
  })
}

const bindDialogRef = ref<InstanceType<typeof BindClassExperimentDialog>>()

const openBindDialog = () => {
  bindDialogRef.value?.open({ classCodes: [props.classCode] })
}

const handleViewDetail = (
  experiment: ExperimentDetailItem,
  courseId: string,
  courseName?: string,
) => {
  router.push({
    path: `/teacher/classes/${props.classCode}/experiments/${experiment.classExperimentId}/detail`,
    query: {
      tabbarName: experiment.experimentName || '实验详情',
      experimentId: experiment.experimentId,
      courseId: courseId,
      courseName: courseName || undefined,
      className: props.className,
    },
  })
}
</script>
