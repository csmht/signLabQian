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
              <Tag :severity="getAttendanceStatus(slotProps.data.attendanceStatus)?.severity">
                {{ getAttendanceStatus(slotProps.data.attendanceStatus)?.label }}
              </Tag>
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
              <Tag :severity="getAttendanceStatus(slotProps.data.attendanceStatus)?.severity">
                {{ getAttendanceStatus(slotProps.data.attendanceStatus)?.label }}
              </Tag>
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
import type { StudentAttendanceInfo, AttendanceListResponse } from '@/core/api/generated'
import { useQueryAttendanceListByClassExperimentId } from '@/features/teacher/experiment/attendance/hooks/useQueryAttendanceList'
import { useUpdateAttendanceSuccess } from '@/features/teacher/experiment/attendance/hooks/useMutateAttendanceUpdate'
import { ATTENDANCE_STATUS, ATTENDANCE_STATUS_OPTIONS } from '@/features/teacher/experiment/attendance/constants'
import PublishAttendanceDialog from '@/features/teacher/class-experiment/components/PublishAttendanceDialog.vue'
import dayjs from 'dayjs'

interface Props {
  classExperimentId: number
}

const props = defineProps<Props>()

const publishDialogVisible = ref(false)
const confirm = useConfirm()

const attendanceList = useQueryAttendanceListByClassExperimentId(props.classExperimentId)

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

function getAttendanceStatus(status: number | undefined) {
  return ATTENDANCE_STATUS_OPTIONS.find((opt) => opt.value === status)
}
</script>
