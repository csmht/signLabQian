<template>
  <div class="space-y-4">
    <!-- 发布签到 -->
    <div class="flex justify-end">
      <Button
        label="发布签到"
        icon="pi pi-qrcode"
        @click="handlePublishAttendance"
      />
    </div>

    <!-- 签到数据 -->
    <div v-if="attendanceData">
      <AttendanceTableCard title="本班签到列表" :data="attendanceData.normalAttendanceList" :loading="attendanceList.isLoading.value" />
      <AttendanceTableCard title="跨班签到列表" :data="attendanceData.crossClassAttendanceList" :loading="attendanceList.isLoading.value" />

      <!-- 未签到列表 -->
      <Card v-if="attendanceData.notAttendanceList?.length">
        <template #title>未签到学生</template>
        <template #content>
          <DataTable :value="attendanceData.notAttendanceList" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]" paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" current-page-report-template="显示 {first} 到 {last} 共 {totalRecords} 条">
            <Column key="studentName" field="studentName" header="姓名" />
            <Column key="studentUsername" field="studentUsername" header="学号" />
            <Column key="attendanceStatus" header="签到状态">
              <template #body>
                <span>未签到</span>
              </template>
            </Column>
            <Column key="action" header="操作">
              <template #body="slotProps">
                <Button
                  label="补签"
                  icon="pi pi-check"
                  severity="success"
                  size="small"
                  @click="handleMakeupAttendance(slotProps.data)"
                  :loading="updateMutation.isPending.value"
                />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <div v-if="!attendanceList.isLoading.value && !attendanceData?.normalAttendanceList?.length && !attendanceData?.crossClassAttendanceList?.length && !attendanceData?.notAttendanceList?.length" class="text-center p-8 text-slate-500">
        暂无签到数据
      </div>
    </div>

    <div v-else-if="attendanceList.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner />
    </div>

    <!-- 发布签到对话框 -->
    <PublishAttendanceDialog
      v-model="publishDialogVisible"
      :class-experiment-id="props.classExperimentId"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import ProgressSpinner from 'primevue/progressspinner'
import type { StudentAttendanceInfo, AttendanceListResponse } from '@/core/api/generated'
import { useQueryAttendanceListByClassExperimentId } from '@/features/teacher/experiment/attendance/hooks/useQueryAttendanceList'
import { useUpdateAttendanceSuccess } from '@/features/teacher/experiment/attendance/hooks/useMutateAttendanceUpdate'
import { ATTENDANCE_STATUS } from '@/features/shared/constants'
import PublishAttendanceDialog from './PublishAttendanceDialog.vue'
import AttendanceTableCard from './AttendanceTableCard.vue'

interface Props {
  classExperimentId: number
  classCode?: string
}

const props = defineProps<Props>()

const publishDialogVisible = ref(false)
const confirm = useConfirm()

// 签到列表查询，使用父组件传入的 classCode
const classCodeRef = computed(() => props.classCode || undefined)
const attendanceList = useQueryAttendanceListByClassExperimentId(
  props.classExperimentId,
  classCodeRef,
)

const updateMutation = useUpdateAttendanceSuccess()

const attendanceData = computed((): AttendanceListResponse | null => {
  return attendanceList.data.value || null
})

const handlePublishAttendance = () => {
  publishDialogVisible.value = true
}

const handleMakeupAttendance = (student: StudentAttendanceInfo) => {
  if (!student.studentUsername) return

  confirm.require({
    message: `确定将学生 ${student.studentName || student.studentUsername} 标记为补签吗？`,
    header: '补签确认',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: '取消',
    acceptLabel: '确认补签',
    accept: () => {
      updateMutation.mutate({
        classExperimentId: props.classExperimentId,
        studentUsername: student.studentUsername,
        attendanceStatus: ATTENDANCE_STATUS.MAKEUP,
      })
    },
  })
}
</script>
