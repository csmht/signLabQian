/**
 * Teacher 端统一路由导航层
 *
 * 所有详情页/功能页跳转都通过此模块，方便集中管理路由路径和参数。
 */

import type { Router } from 'vue-router'

// ============================================================================
// 班级
// ============================================================================

export function navigateToClassList(router: Router) {
  router.push('/teacher/classes')
}

export function navigateToClassCreate(router: Router) {
  router.push('/teacher/classes/create')
}

export function navigateToClassImport(router: Router) {
  router.push('/teacher/classes/import')
}

export function navigateToClassBind(router: Router) {
  router.push('/teacher/classes/bind')
}

export function navigateToClassEdit(
  router: Router,
  classItem: { classCode?: string; className?: string; id?: number },
) {
  if (!classItem.classCode) return

  router.push({
    path: `/teacher/classes/${classItem.classCode}/edit`,
    query: {
      tabbarName: classItem.className || '编辑班级',
      ...(classItem.id ? { id: classItem.id.toString() } : {}),
    },
  })
}

// ============================================================================
// 班级实验
// ============================================================================

export type ClassExperimentTab = 'attendance' | 'grading' | 'procedures' | 'extensions' | 'statistics' | 'quiz'

export interface NavigateToClassExperimentDetailParams {
  classExperimentId?: number
  experimentId?: string | number
  courseId?: string
  courseName?: string
  experimentName?: string
  activeTab?: ClassExperimentTab
}

export function navigateToClassExperimentDetail(
  router: Router,
  params: NavigateToClassExperimentDetailParams,
) {
  const {
    classExperimentId,
    experimentId,
    courseId,
    courseName,
    experimentName,
    activeTab,
  } = params

  if (!classExperimentId) return

  router.push({
    path: `/teacher/class-experiments/${classExperimentId}/detail`,
    query: {
      tabbarName: experimentName || '班级实验详情',
      experimentId: experimentId?.toString(),
      courseId: courseId || '',
      courseName: courseName || '',
      experimentName: experimentName || '',
      activeTab,
    },
  })
}

// ============================================================================
// 实验模版
// ============================================================================

export function navigateToExperimentList(router: Router) {
  router.push('/teacher/experiments')
}

export function navigateToExperimentCreate(router: Router) {
  router.push('/teacher/experiments/create')
}

export function navigateToExperimentEdit(
  router: Router,
  experiment: { id?: number; experimentName?: string },
) {
  if (!experiment.id) return

  router.push({
    path: `/teacher/experiments/${experiment.id}/edit`,
    query: {
      tabbarName: experiment.experimentName || '实验编辑',
    },
  })
}

// ============================================================================
// 课程
// ============================================================================

export function navigateToCourseList(router: Router) {
  router.push('/teacher/courses')
}

export function navigateToCourseCreate(router: Router) {
  router.push('/teacher/courses/create')
}

export function navigateToCourseDetail(
  router: Router,
  course: { courseId?: string; courseName?: string; id?: number },
) {
  if (!course.courseId) return

  router.push({
    path: `/teacher/courses/${course.courseId}/detail`,
    query: {
      tabbarName: course.courseName || '课程详情',
      courseName: course.courseName || '',
      courseId: course.id?.toString(),
    },
  })
}

// ============================================================================
// 视频
// ============================================================================

export function navigateToVideoUpload(router: Router) {
  router.push('/teacher/videos/upload')
}

export function navigateToVideoDetail(
  router: Router,
  video: { id?: number; originalFileName?: string },
) {
  if (!video.id) return

  router.push({
    path: `/teacher/videos/${video.id}/detail`,
    query: { tabbarName: video.originalFileName || '视频详情' },
  })
}

// ============================================================================
// 题目
// ============================================================================

export function navigateToTopicList(router: Router) {
  router.push('/teacher/topics')
}

export function navigateToTopicCreate(router: Router) {
  router.push('/teacher/topics/create')
}

export function navigateToTopicDetail(
  router: Router,
  topic: { id?: number; content?: string },
) {
  if (!topic.id) return

  router.push({
    path: `/teacher/topics/${topic.id}`,
    query: {
      tabbarName: topic.content?.substring(0, 30) || '题目详情',
    },
  })
}

// ============================================================================
// 用户
// ============================================================================

export function navigateToUserImport(router: Router) {
  router.push('/teacher/users/import')
}
