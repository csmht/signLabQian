import { type Ref, unref, computed } from 'vue'
import { getApiStudentExperimentsClassExperiments } from '@/core/api/generated'
import { postApiStudentProcedureSubmissionsCourseSessions } from '@/core/api/generated'
import client from '@/core/api/config'
import { useQuery } from '@tanstack/vue-query'
import { studentKeys } from '@/hooks/keys'
import type { ClassExperimentDetailResponse } from '@/core/api/generated'

export type CourseInfo = {
  courseId: ClassExperimentDetailResponse['courseId']
  courseName: ClassExperimentDetailResponse['courseName']
  classExperiments: ClassExperimentDetailResponse[]
}

export function useQueryCourses() {
  const query = useQuery({
    queryKey: studentKeys.courses.list(),
    queryFn: () =>
      getApiStudentExperimentsClassExperiments({
        client,
      }),
    select: (response) => {
      const pageData = response.data?.data
      const classExperiments = Array.isArray(pageData)
        ? pageData
        : pageData?.records ?? []

      const courseMap = new Map<string, ClassExperimentDetailResponse[]>()

      classExperiments.forEach((classExperiment: ClassExperimentDetailResponse) => {
        if (classExperiment.courseId) {
          if (!courseMap.has(classExperiment.courseId)) {
            courseMap.set(classExperiment.courseId, [])
          }
          courseMap.get(classExperiment.courseId)!.push(classExperiment)
        }
      })

      const courses: CourseInfo[] = Array.from(courseMap.entries()).map(
        ([courseId, classExperiments]) => ({
          courseId,
          courseName: classExperiments[0]?.courseName || '未命名课程',
          classExperiments,
        })
      )

      return courses
    },
  })

  return {
    courses: query.data,
    query,
  }
}

export function useQueryCourseSessions() {
  const query = useQuery({
    queryKey: studentKeys.courses.sessions(),
    queryFn: () =>
      postApiStudentProcedureSubmissionsCourseSessions({
        body: { pageable: false },
        client,
      }),
    select: (response) => {
      const data = response.data?.data
      return Array.isArray(data) ? data : data?.records ?? []
    },
  })

  return {
    courseSessions: query.data,
    isLoading: query.isLoading,
    query,
  }
}

export type ExperimentInfo = {
  experimentId: ClassExperimentDetailResponse['experimentId']
  experimentName: ClassExperimentDetailResponse['experimentName']
  classExperiments: ClassExperimentDetailResponse[]
}

export function useQueryCourseExperiments(courseId: Ref<string>) {
  const query = useQuery({
    queryKey: computed(() => studentKeys.courses.experiments(unref(courseId))),
    queryFn: () =>
      getApiStudentExperimentsClassExperiments({
        client,
      }),
    select: (response) => {
      const pageData = response.data?.data
      const classExperiments = Array.isArray(pageData)
        ? pageData
        : pageData?.records ?? []

      const courseExperiments = classExperiments.filter(
        (exp) => exp.courseId === unref(courseId)
      )

      const validExperiments = courseExperiments.filter(
        (exp): exp is ClassExperimentDetailResponse & { experimentId: number } => !!exp.experimentId
      )

      const experimentMap = new Map<ClassExperimentDetailResponse['experimentId'], ClassExperimentDetailResponse[]>()
      validExperiments.forEach((classExperiment) => {
        const experimentId = classExperiment.experimentId!
        if (!experimentMap.has(experimentId)) {
          experimentMap.set(experimentId, [])
        }
        experimentMap.get(experimentId)!.push(classExperiment)
      })

      const experiments: ExperimentInfo[] = Array.from(experimentMap.entries()).map(
        ([experimentId, classExperiments]) => ({
          experimentId,
          experimentName: classExperiments[0]?.experimentName || '未命名实验',
          classExperiments,
        })
      )

      const courseName = validExperiments[0]?.courseName || '未命名课程'

      return {
        experiments,
        courseName,
      }
    },
    enabled: computed(() => !!unref(courseId)),
  })

  return {
    experiments: computed(() => query.data.value?.experiments),
    courseName: computed(() => query.data.value?.courseName),
    query,
  }
}
