<template>
  <Card v-if="data?.length">
    <template #title>{{ title }}</template>
    <template #content>
      <DataTable
        :value="data"
        :loading="loading"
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
</template>

<script setup lang="ts">
import type { StudentAttendanceInfo } from '@/core/api/generated'
import { getAttendanceStatus } from '@/features/shared/constants'
import dayjs from 'dayjs'

defineProps<{
  title: string
  data: StudentAttendanceInfo[] | undefined
  loading: boolean
}>()
</script>
