<template>
  <div class="space-y-4">
    <!-- 基本信息 -->
    <Card>
      <template #title>基本信息</template>
      <template #content>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-if="'studentUsername' in data && data.studentUsername">
            <p class="text-sm text-slate-600">学生用户名</p>
            <p class="font-medium">{{ data.studentUsername || '-' }}</p>
          </div>
          <div>
            <p class="text-sm text-slate-600">步骤类型</p>
            <p class="font-medium">题库答题</p>
          </div>
          <div>
            <p class="text-sm text-slate-600">步骤序号</p>
            <p class="font-medium">{{ data.number ?? '-' }}</p>
          </div>
          <div v-if="'submissionTime' in data && data.submissionTime">
            <p class="text-sm text-slate-600">提交时间</p>
            <p class="font-medium">{{ formatDateTime(data.submissionTime) }}</p>
          </div>
          <div v-if="data.score !== undefined">
            <p class="text-sm text-slate-600">得分</p>
            <Tag :value="`${data.score} 分`" severity="success" />
          </div>
        </div>
      </template>
    </Card>

    <!-- 题库详情 -->
    <Card v-if="data.topicDetail">
      <template #title>题库详情</template>
      <template #content>
        <div class="space-y-3">
          <div v-if="data.topicDetail.isRandom !== undefined">
            <p class="text-sm text-slate-600">随机抽取</p>
            <p class="font-medium">{{ data.topicDetail.isRandom ? '是' : '否' }}</p>
          </div>
          <div v-if="data.topicDetail.tags">
            <p class="text-sm text-slate-600">标签限制</p>
            <p class="font-medium">{{ data.topicDetail.tags }}</p>
          </div>

          <!-- 题目列表 -->
          <div v-if="data.topicDetail.topics && data.topicDetail.topics.length > 0">
            <p class="text-sm text-slate-600 mb-2">题目列表</p>
            <Accordion multiple>
              <AccordionPanel
                v-for="(topic, index) in data.topicDetail.topics"
                :key="topic.id || index"
                :value="index"
              >
                <AccordionHeader>
                  <div class="flex w-full items-center justify-between">
                    <span class="font-medium">第 {{ topic.number || index + 1 }} 题</span>
                    <div class="flex items-center gap-2">
                      <Tag :value="getQuestionTypeText(topic.type)" severity="info" size="small" />
                      <Tag :value="topic.isCorrect ? '正确' : '错误'" :severity="topic.isCorrect ? 'success' : 'danger'" size="small" />
                    </div>
                  </div>
                </AccordionHeader>
                <AccordionContent>
                  <div class="space-y-2 text-sm">
                    <div>
                      <span class="text-slate-600">题目类型：</span>
                      <span class="font-medium">{{ getQuestionTypeText(topic.type) }}</span>
                    </div>
                    <div>
                      <span class="text-slate-600">题目内容：</span>
                      <p class="mt-1 text-slate-700" v-html="topic.content || '-'"></p>
                    </div>
                    <div v-if="topic.choices && topic.choices.length > 0">
                      <span class="text-slate-600">选项：</span>
                      <div class="mt-1 space-y-1">
                        <div v-for="choice in topic.choices" :key="choice.optionKey" class="flex items-start gap-2">
                          <span class="font-medium">{{ choice.optionKey }}.</span>
                          <span class="text-slate-700">{{ choice.optionContent }}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span class="text-slate-600">学生答案：</span>
                      <p class="mt-1 font-medium">{{ topic.studentAnswer || '-' }}</p>
                    </div>
                    <div>
                      <span class="text-slate-600">正确答案：</span>
                      <p class="mt-1 text-green-600">{{ topic.correctAnswer || '-' }}</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionPanel>
            </Accordion>
          </div>
        </div>
      </template>
    </Card>

    <!-- 教师评语 -->
    <Card v-if="data.teacherComment">
      <template #title>教师评语</template>
      <template #content>
        <p class="text-sm text-slate-700">{{ data.teacherComment }}</p>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import type { StudentTopicProcedureDetailResponse } from '@/core/api/generated'
import { formatDateTime } from '@/features/shared/utils/formatters'

interface Props {
  data: StudentTopicProcedureDetailResponse
}

defineProps<Props>()

const getQuestionTypeText = (type?: number): string => {
  const typeMap: Record<number, string> = {
    0: '单选题',
    1: '多选题',
    2: '判断题',
    3: '填空题',
    4: '简答题',
  }
  return typeMap[type ?? 0] || '未知题型'
}
</script>
