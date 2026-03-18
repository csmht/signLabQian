<template>
  <Dialog v-model:visible="visible" header="小测统计" :modal="true" :style="{ width: '100vw', maxWidth: '90vw' }">
    <div v-if="statisticsQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="!statisticsQuery.data.value" class="text-center p-8 text-slate-500">
      暂无统计数据
    </div>
    <div v-else class="space-y-6">
      <!-- 基本信息 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">总参与人数</div>
          <div class="text-2xl font-bold text-slate-900">{{ statisticsQuery.data.value?.totalParticipants  }}</div>
        </div>
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">已提交人数</div>
          <div class="text-2xl font-bold text-slate-900">{{ statisticsQuery.data.value?.submittedCount  }}</div>
        </div>
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">完成率</div>
          <div class="text-2xl font-bold text-slate-900">{{ formatPercent(statisticsQuery.data.value?.completionRate) }}</div>
        </div>
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">平均分</div>
          <div class="text-2xl font-bold text-slate-900">{{ statisticsQuery.data.value?.averageScore?.toFixed(1)  }}</div>
        </div>
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">正确率</div>
          <div class="text-2xl font-bold text-slate-900">{{ formatPercent(statisticsQuery.data.value?.correctRate) }}</div>
        </div>
        <div class="rounded-lg bg-slate-50 p-4">
          <div class="text-sm text-slate-500">状态</div>
          <div class="text-lg font-medium" :class="getStatusColor(statisticsQuery.data.value?.status)">
            {{ getStatusText(statisticsQuery.data.value?.status) }}
          </div>
        </div>
      </div>

      <!-- 题目统计 -->
      <div v-if="statisticsQuery.data.value?.topicStatistics && statisticsQuery.data.value.topicStatistics.length > 0">
        <h3 class="text-lg font-semibold text-slate-900 mb-3">题目统计</h3>
        <DataTable :value="statisticsQuery.data.value.topicStatistics" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]">
          <Column field="type" header="题型" >
            <template #body="slotProps:{data: TopicStatistics}">
              <Tag>{{ getTopicTypeText(slotProps.data.type) }}</Tag>
            </template>
          </Column>
          <Column field="content" header="题目内容">
            <template #body="slotProps">
              <div class="space-y-2 py-1">
                <div class="line-clamp-2 text-sm">{{ stripHtml(slotProps.data.content) }}</div>
                <div
                  v-if="isChoiceTopic(slotProps.data.type) && getTopicChoices(slotProps.data).length > 0"
                  class="space-y-1 text-xs text-slate-600"
                >
                  <div
                    v-for="choice in getTopicChoices(slotProps.data)"
                    :key="choice.optionKey"
                    class="flex items-start gap-2 rounded bg-slate-50 px-2 py-1"
                  >
                    <span class="font-medium text-slate-700">{{ choice.optionKey }}.</span>
                    <span class="flex-1" v-html="choice.optionContent"></span>
                  </div>
                </div>
              </div>
            </template>
          </Column>
          <Column field="correctAnswer" header="正确答案"  />
          <Column field="correctCount" header="答对人数"  />
          <Column field="incorrectCount" header="答错人数"  />
          <Column field="correctRate" header="正确率" >
            <template #body="slotProps">
              <span :class="slotProps.data.correctRate && slotProps.data.correctRate >= 0.6 ? 'text-green-600' : 'text-red-600'">
                {{ formatPercent(slotProps.data.correctRate) }}
              </span>
            </template>
          </Column>
        </DataTable>
      </div>

      <!-- 学生答题列表 -->
      <div v-if="statisticsQuery.data.value?.studentAnswers && statisticsQuery.data.value.studentAnswers.length > 0">
        <h3 class="text-lg font-semibold text-slate-900 mb-3">学生答题列表</h3>
        <DataTable :value="statisticsQuery.data.value.studentAnswers" :paginator="true" :rows="10" :rows-per-page-options="[10, 20, 50]">
          <Column field="studentUsername" header="学号" style="width: 120px" />
          <Column field="classCode" header="班级" style="width: 100px" />
          <Column field="score" header="得分" style="width: 80px">
            <template #body="slotProps">
              <span class="font-medium">{{ slotProps.data.score?.toFixed(1) }}</span>
            </template>
          </Column>
          <Column field="isCorrect" header="全对" style="width: 80px">
            <template #body="slotProps">
              <i v-if="slotProps.data.isCorrect" class="pi pi-check text-green-600"></i>
              <i v-else class="pi pi-times text-slate-400"></i>
            </template>
          </Column>
          <Column field="submissionTime" header="提交时间" style="width: 180px">
            <template #body="slotProps">
              {{ slotProps.data.submissionTime ? dayjs(slotProps.data.submissionTime).format('YYYY/MM/DD HH:mm') : '-' }}
            </template>
          </Column>
          <Column header="操作" style="width: 120px">
            <template #body="slotProps">
              <Button
                label="查看详情"
                link
                size="small"
                @click="handleViewDetail(slotProps.data.studentUsername)"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>

    <div class="mt-6 flex justify-end">
      <Button label="关闭" outlined @click="visible = false" />
    </div>
  </Dialog>

  <!-- 学生答题详情对话框 -->
  <Dialog v-model:visible="detailVisible" header="学生答题详情" :modal="true" :style="{ width: '100vw', maxWidth: '80vw' }">
    <div v-if="detailQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="!detailData" class="text-center p-8 text-slate-500">
      暂无答题详情
    </div>
    <div v-else class="space-y-4">
      <!-- 基本信息 -->
      <div class="rounded-lg bg-slate-50 p-4">
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-slate-500">学生：</span>
            <span class="font-medium">{{ detailData.quizId }}</span>
          </div>
          <div>
            <span class="text-slate-500">提交时间：</span>
            <span class="font-medium">{{ detailData.submissionTime ? dayjs(detailData.submissionTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
          </div>
          <div>
            <span class="text-slate-500">得分：</span>
            <span class="font-bold text-slate-900">{{ detailData.score?.toFixed(1) || '0.0' }}</span>
          </div>
          <div>
            <span class="text-slate-500">状态：</span>
            <span class="font-medium">{{ detailData.isSubmitted ? '已提交' : '未提交' }}</span>
          </div>
        </div>
      </div>

      <!-- 题目详情 -->
      <div v-if="detailData.topics && detailData.topics.length > 0" class="space-y-4">
        <div v-for="topic in detailData.topics.filter(t=>t.studentAnswer !== null)" :key="topic.topicId" class="rounded-lg border p-4">
          <div class="mb-2 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="rounded bg-slate-100 px-2 py-1 text-sm font-medium">{{ topic.number }}</span>
              <span class="text-sm text-slate-500">{{ getTopicTypeText(topic.type) }}</span>
            </div>
            <span :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
              <i :class="topic.isCorrect ? 'pi pi-check' : 'pi pi-times'" class="pi"></i>
              {{ topic.isCorrect ? '正确' : '错误' }}
            </span>
          </div>
          <div class="mb-2 text-sm" v-html="topic.content"></div>
          <div v-if="topic.choices && topic.choices.length > 0" class="mb-3 space-y-2 text-sm">
            <div
              v-for="choice in topic.choices"
              :key="choice.optionKey"
              class="flex items-start gap-2 rounded-md bg-slate-50 px-3 py-2"
            >
              <span class="font-medium text-slate-700">{{ choice.optionKey }}.</span>
              <span class="flex-1 text-slate-700" v-html="choice.optionContent"></span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-slate-500">正确答案：</span>
              <span class="font-medium text-green-600">{{ topic.correctAnswer || '-' }}</span>
            </div>
            <div>
              <span class="text-slate-500">学生答案：</span>
              <span class="font-medium" :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">{{ topic.studentAnswer || '-' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6 flex justify-end">
      <Button label="关闭" outlined @click="detailVisible = false" />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import Dialog from 'primevue/dialog'
import dayjs from 'dayjs'
import type { TopicChoice, TopicStatistics } from '@/core/api/generated'
import { useQueryClassroomQuizStatistics, useQueryStudentQuizDetail } from '../hooks/useClassroomQuiz'

const props = defineProps<{
  quizId?: number
}>()

const visible = defineModel<boolean>('visible', { default: false })

const statisticsQuery = useQueryClassroomQuizStatistics(
  computed(() => props.quizId),
)

const detailVisible = ref(false)
const currentStudentUsername = ref<string>()

const detailQuery = useQueryStudentQuizDetail(
  computed(() => props.quizId),
  computed(() => currentStudentUsername.value),
  { enable: computed(() => detailVisible.value) }
)

const detailData = computed(() => detailQuery.data.value)

const formatPercent = (value?: number | null) => {
  if (value === undefined || value === null) return '0%'
  return `${value}%`
}

const getStatusText = (status?: number) => {
  switch (status) {
    case 0: return '未开始'
    case 1: return '进行中'
    case 2: return '已结束'
    default: return '未知'
  }
}

const getStatusColor = (status?: number) => {
  switch (status) {
    case 0: return 'text-slate-500'
    case 1: return 'text-blue-600'
    case 2: return 'text-green-600'
    default: return 'text-slate-400'
  }
}

const getTopicTypeText = (type?: number) => {
  switch (type) {
    case 1: return '单选题'
    case 2: return '多选题'
    case 3: return '判断题'
    case 4: return '填空题'
    case 5: return '简答题'
    default: return '未知'
  }
}

type TopicStatisticsWithChoices = TopicStatistics & {
  choices?: TopicChoice[]
}

const isChoiceTopic = (type?: number) => type === 1 || type === 2

const getTopicChoices = (topic?: TopicStatistics | null) => {
  return (topic as TopicStatisticsWithChoices | undefined)?.choices ?? []
}

const stripHtml = (html?: string) => {
  if (!html) return ''
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

const handleViewDetail = (studentUsername?: string) => {
  if (!studentUsername) return
  currentStudentUsername.value = studentUsername
  detailVisible.value = true
}
</script>
