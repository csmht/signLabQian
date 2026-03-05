<template>
  <div v-if="attendanceData" class="space-y-4">
    <!-- 发布签到按钮 -->
    <div class="flex justify-end">
      <Button
        label="发布签到"
        icon="pi pi-qrcode"
        @click="handlePublishAttendance"
      />
    </div>

    <!-- 签到列表 -->
    <Card v-if="attendanceData.normalAttendanceList?.length">
      <template #title>本班签到列表</template>
      <template #content>
        <DataTable
          :value="attendanceData.normalAttendanceList"
          :loading="attendanceList.isLoading.value"
          :paginator="true"
          :rows="10"
          :rows-per-page-options="[10, 20, 50]"
        >
          <Column key="studentName" field="studentName" header="姓名" />
          <Column key="studentUsername" field="studentUsername" header="学号" />
          <Column key="className" field="className" header="班级" />
          <Column key="attendanceTime" header="签到时间">
            <template #body="slotProps">
              {{ dayjs(slotProps.data.attendanceTime).format('YYYY/MM/DD HH:mm') }}
            </template>
          </Column>
          <Column key="attendanceStatus" header="签到状态">
            <template #body="slotProps">
              <span>{{ getAttendanceStatusLabel(slotProps.data.attendanceStatus) }}</span>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- 跨班签到列表 -->
    <Card v-if="attendanceData.crossClassAttendanceList?.length">
      <template #title>跨班签到列表</template>
      <template #content>
        <DataTable
          :value="attendanceData.crossClassAttendanceList"
          :loading="attendanceList.isLoading.value"
          :paginator="true"
          :rows="10"
          :rows-per-page-options="[10, 20, 50]"
        >
          <Column key="studentName" field="studentName" header="姓名" />
          <Column key="studentUsername" field="studentUsername" header="学号" />
          <Column key="className" field="className" header="班级" />
          <Column key="attendanceTime" header="签到时间">
            <template #body="slotProps">
              {{ dayjs(slotProps.data.attendanceTime).format('YYYY/MM/DD HH:mm') }}
            </template>
          </Column>
          <Column key="attendanceStatus" header="签到状态">
            <template #body="slotProps">
              <span>{{ getAttendanceStatusLabel(slotProps.data.attendanceStatus) }}</span>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- 未签到列表 -->
    <Card v-if="attendanceData.notAttendanceList?.length">
      <template #title>未签到学生</template>
      <template #content>
        <DataTable :value="attendanceData.notAttendanceList" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]">
          <Column key="studentName" field="studentName" header="姓名" />
          <Column key="studentUsername" field="studentUsername" header="学号" />
          <Column key="attendanceStatus" header="签到状态">
            <template #body="slotProps">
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

    <!-- 发布签到对话框 -->
    <PublishAttendanceDialog
      v-model="publishDialogVisible"
      :class-experiment-id="props.classExperimentId"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Select from 'primevue/select'
import Button from 'primevue/button'
import type { StudentAttendanceInfo, AttendanceListResponse } from '@/core/api/generated'
import { useQueryAttendanceList } from '@/features/teacher/experiment/attendance/hooks/useQueryAttendanceList'
import { useUpdateAttendanceSuccess } from '@/features/teacher/experiment/attendance/hooks/useMutateAttendanceUpdate'
import { ATTENDANCE_STATUS, ATTENDANCE_STATUS_OPTIONS } from '@/features/teacher/experiment/attendance/constants'
import PublishAttendanceDialog from '@/features/teacher/class-experiment/components/PublishAttendanceDialog.vue'
import dayjs from 'dayjs'

interface Props {
  classCode: string
  experimentId: string
  enable: boolean
  classExperimentId: number
}

const props = defineProps<Props>()

const publishDialogVisible = ref(false)

const attendanceList = useQueryAttendanceList({
  classCode: computed(() => props.classCode),
  experimentId: computed(() => props.experimentId),
  enable: computed(() => props.enable),
})

const updateMutation = useUpdateAttendanceSuccess()

const attendanceData = computed((): AttendanceListResponse | null => {
  return attendanceList.data.value || null
})

const handlePublishAttendance = () => {
  publishDialogVisible.value = true
}

const handleUpdateStatus = (student: StudentAttendanceInfo, status: number) => {
  if (!student.studentUsername) return

  updateMutation.mutate({
    classExperimentId: props.classExperimentId,
    studentUsername: student.studentUsername,
    attendanceStatus: status,
  })
}

const handleMakeupAttendance = (student: StudentAttendanceInfo) => {
  if (!student.studentUsername) return

  updateMutation.mutate({
    classExperimentId: props.classExperimentId,
    studentUsername: student.studentUsername,
    attendanceStatus: ATTENDANCE_STATUS.MAKEUP,
  })
}

const getAttendanceStatusLabel = (status: number | undefined): string => {
  const option = ATTENDANCE_STATUS_OPTIONS.find((opt) => opt.value === status)
  return option?.label || '-'
}
</script>
