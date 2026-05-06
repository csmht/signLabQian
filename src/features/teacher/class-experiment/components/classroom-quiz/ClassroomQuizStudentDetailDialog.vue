<template>
  <Dialog v-model:visible="visible" header="学生答题详情" modal :draggable="false" :style="{ width: '100vw', maxWidth: '80vw' }">
    <div v-if="detailQuery.isLoading.value" class="flex justify-center p-8">
      <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
    </div>
    <div v-else-if="!detailData" class="p-8 text-center text-slate-500">
      暂无答题详情
    </div>
    <div v-else class="space-y-4">
      <div class="rounded-lg bg-slate-50 p-4">
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-slate-500">学生：</span>
            <span class="font-medium">{{ studentUsername || '-' }}</span>
          </div>
          <div>
            <span class="text-slate-500">提交时间：</span>
            <span class="font-medium">{{ detailData.submissionTime ? dayjs(detailData.submissionTime).format('YYYY/MM/DD HH:mm') : '-' }}</span>
          </div>
          <div>
            <span class="text-slate-500">得分：</span>
            <span class="font-bold text-slate-900">{{ formatQuizScore(detailData.score) }}</span>
          </div>
          <div>
            <span class="text-slate-500">状态：</span>
            <span class="font-medium">{{ detailData.isSubmitted ? '已提交' : '未提交' }}</span>
          </div>
        </div>
      </div>

      <div v-if="answeredTopics.length > 0" class="space-y-4">
        <div v-for="topic in answeredTopics" :key="topic.topicId" class="rounded-lg border p-4">
          <div class="mb-2 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="rounded bg-slate-100 px-2 py-1 text-sm font-medium">{{ topic.number }}</span>
              <span class="text-sm text-slate-500">{{ getQuizTopicTypeText(topic.type) }}</span>
            </div>
            <span :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
              <i :class="topic.isCorrect ? 'pi pi-check' : 'pi pi-times'" class="pi"></i>
              {{ topic.isCorrect ? '正确' : '错误' }}
            </span>
          </div>
          <div class="mb-2 text-sm" v-html="topic.content"></div>
          <ClassroomQuizTopicChoices
            v-if="topic.choices && topic.choices.length > 0"
            :choices="topic.choices"
            class="mb-3"
          />
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-slate-500">正确答案：</span>
              <span class="font-medium text-green-600">{{ formatQuizTopicAnswer(topic.type, topic.correctAnswer, topic.choices) }}</span>
            </div>
            <div>
              <span class="text-slate-500">学生答案：</span>
              <span class="font-medium" :class="topic.isCorrect ? 'text-green-600' : 'text-red-600'">
                {{ formatQuizTopicAnswer(topic.type, topic.studentAnswer, topic.choices) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <Button label="关闭" severity="secondary" @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import { useQueryStudentQuizDetail } from '@/features/teacher/class-experiment/hooks/useClassroomQuiz'
import ClassroomQuizTopicChoices from './ClassroomQuizTopicChoices.vue'
import {
  formatQuizScore,
  formatQuizTopicAnswer,
  getQuizTopicTypeText,
} from '@/features/teacher/class-experiment/utils/classroomQuiz'

const props = defineProps<{
  quizId?: number
  studentUsername?: string
}>()

const visible = defineModel<boolean>('visible', { default: false })

const detailQuery = useQueryStudentQuizDetail(
  computed(() => props.quizId),
  computed(() => props.studentUsername),
  { enable: computed(() => visible.value && !!props.studentUsername) }
)

const detailData = computed(() => detailQuery.data.value)
const answeredTopics = computed(() => detailData.value?.topics?.filter(topic => topic.studentAnswer !== null) ?? [])
</script>
