<template>
  <MobileLayout :title="experimentName">
    <div class="space-y-4">
      <!-- 概览卡片（包含签到状态） -->
      <ExperimentOverview
        :course-id="courseId"
        :experiment-id="Number(experimentId)"
      />

      <!-- 课堂小测入口 -->
      <Card v-if="currentClassExperimentId" class="hover:shadow-md">
        <template #content>
          <button
            type="button"
            class="w-full cursor-pointer py-2 text-left"
            @click="handleEnterQuiz"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="pi pi-file-edit text-blue-500"></i>
                <span class="text-sm">课堂小测</span>
              </div>
              <i class="pi pi-chevron-right text-xs text-gray-400"></i>
            </div>
            <div class="pt-4">
              <p class="text-xs text-gray-500">点击查看进行中的小测</p>
            </div>
          </button>
        </template>
      </Card>

      <!-- 实验步骤列表 -->
      <ExperimentSteps
        v-if="currentClassCode"
        :course-id="courseId"
        :experiment-id="experimentId"
        :class-code="currentClassCode"
      />
      <div v-else class="text-center py-12">
        <p class="text-sm text-gray-500">未找到班级信息</p>
      </div>
    </div>
  </MobileLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRouter } from 'vue-router'
import MobileLayout from '@/features/student/shared/components/MobileLayout.vue'
import ExperimentOverview from '@/features/student/experiments/components/ExperimentOverview.vue'
import ExperimentSteps from '@/features/student/experiments/components/ExperimentSteps.vue'
import { useQueryCourseExperiments } from '@/features/student/courses/hooks'

const route = useRoute()
const router = useRouter()
const params = route.params as { experimentId: string }
const query = route.query as { courseId?: string }
const courseId = query.courseId || ''
const experimentId = params.experimentId

// 获取课程实验列表以找到对应的 classCode 和实验名称（如果有 courseId）
const { experiments } = courseId
  ? useQueryCourseExperiments(computed(() => courseId))
  : { experiments: ref(undefined) }

// 获取实验名称
const experimentName = computed(() => {
  if (!experiments.value) return '实验详情'

  const experiment = experiments.value.find(
    (exp: any) => String(exp.experimentId) === experimentId
  )

  return experiment?.experimentName || '实验详情'
})

const currentExperiment = computed(() => {
  if (!experiments.value) return undefined

  return experiments.value.find(
    (exp: any) => String(exp.experimentId) === experimentId
  )
})

// 当前实验的 classCode（取第一个班级的编号）
const currentClassCode = computed(() => {
  const experiment = currentExperiment.value

  if (!experiment || !experiment.classExperiments || experiment.classExperiments.length === 0) {
    return undefined
  }

  const firstClassExperiment = experiment.classExperiments[0]

  // 优先使用主班级编号，合班场景回退到首个班级编号
  return firstClassExperiment?.classCode || firstClassExperiment?.classCodes?.[0]
})

// 当前班级实验 ID（用于小测入口）
const currentClassExperimentId = computed(() => {
  const experiment = currentExperiment.value

  if (!experiment || !experiment.classExperiments || experiment.classExperiments.length === 0) {
    return undefined
  }

  // 返回第一个班级实验的 ID
  return experiment.classExperiments[0]!.classExperimentId
})

// 进入课堂小测
const handleEnterQuiz = () => {
  if (!currentClassExperimentId.value) return

  router.push({
    path: '/student/classroom-quiz',
    query: {
      classExperimentId: currentClassExperimentId.value,
      classCode: currentClassCode.value || undefined,
      experimentId,
      courseId: courseId || undefined,
    },
  })
}
</script>
