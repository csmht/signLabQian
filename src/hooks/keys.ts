// Central Query Key Factory.
// See plans/cuddly-waddling-clover.md. All query keys must come from here so that
// `invalidateQueries(<namespace>.all)` prefix-matches every child key in the same namespace.

// === teacher namespaces (external constants to avoid self-reference) ===
const tClasses = ['teacher', 'classes'] as const
const tExperiments = ['teacher', 'experiments'] as const
const tCourses = ['teacher', 'courses'] as const
const tTopics = ['teacher', 'topics'] as const
const tTags = ['teacher', 'tags'] as const
const tVideos = ['teacher', 'videos'] as const
const tProcedures = ['teacher', 'procedures'] as const
const tSubmissions = ['teacher', 'submissions'] as const
const tAttendance = ['teacher', 'attendance'] as const
const tClassExperiment = ['teacher', 'class-experiment'] as const
const tClassroomQuiz = ['teacher', 'classroom-quiz'] as const
const tOverview = ['teacher', 'overview'] as const
const tStudents = ['teacher', 'students'] as const
const tUsers = ['teacher', 'users'] as const

// === student namespaces ===
const sExperiments = ['student', 'experiments'] as const
const sCourses = ['student', 'courses'] as const
const sGrades = ['student', 'grades'] as const
const sAttendance = ['student', 'attendance'] as const
const sQuiz = ['student', 'classroom-quiz'] as const
const sSubmissions = ['student', 'procedure-submissions'] as const

// === auth / shared namespaces ===
const authRoot = ['auth'] as const
const sharedVideo = ['shared', 'video'] as const

export const teacherKeys = {
  classes: {
    all: tClasses,
    page: (current: number, size: number) =>
      [...tClasses, 'page', current, size] as const,
    list: () => [...tClasses, 'list'] as const,
    byCode: (classCode: string) =>
      [...tClasses, 'code', classCode] as const,
    experiments: (classCode: string | undefined) =>
      [...tClasses, 'experiments', classCode] as const,
    experimentsGrouped: (classCode: string | undefined) =>
      [...tClasses, 'experiments-grouped', classCode] as const,
    experimentDetail: (classCode: string, experimentId: string) =>
      [...tClasses, 'experiment-detail', classCode, experimentId] as const,
    studentsRoot: (classCode: string) =>
      [...tClasses, 'students', classCode] as const,
    studentsPage: (
      classCode: string,
      current: number,
      size: number,
      keyword: string,
    ) => [...tClasses, 'students', classCode, current, size, keyword] as const,
  },

  experiments: {
    all: tExperiments,
    page: (
      current: number,
      size: number,
      courseId: string | undefined,
      experimentName: string | undefined,
    ) => [...tExperiments, 'page', current, size, courseId, experimentName] as const,
    list: (courseId: string | undefined, experimentName: string | undefined) =>
      [...tExperiments, 'list', courseId, experimentName] as const,
    byCourse: (courseId: string) =>
      [...tExperiments, 'by-course', courseId] as const,
    detail: (id: number | undefined) =>
      [...tExperiments, 'detail', id] as const,
    statistics: (classExperimentId: number | undefined) =>
      [...tExperiments, 'statistics', classExperimentId] as const,
    studentProcedures: (studentUsername: string, classExperimentId: number) =>
      [...tExperiments, 'student-procedures', studentUsername, classExperimentId] as const,
  },

  courses: {
    all: tCourses,
    page: (current: number, size: number) =>
      [...tCourses, 'page', current, size] as const,
    list: () => [...tCourses, 'list'] as const,
    detail: (id: number) => [...tCourses, 'detail', id] as const,
    experiments: (courseId: string | undefined) =>
      [...tCourses, 'experiments', courseId] as const,
    classExperiments: (courseId: string | undefined) =>
      [...tCourses, 'class-experiments', courseId] as const,
    grades: (courseId: string) =>
      [...tCourses, 'grades', courseId] as const,
    submissions: (classExperimentId: number | undefined) =>
      [...tCourses, 'submissions', classExperimentId] as const,
  },

  topics: {
    all: tTopics,
    page: (filters: Record<string, unknown>) =>
      [...tTopics, 'page', filters] as const,
    list: (filters: Record<string, unknown> | undefined) =>
      [...tTopics, 'list', filters] as const,
    count: (filters: Record<string, unknown> | undefined) =>
      [...tTopics, 'count', filters] as const,
    listAll: (total: number, filters: Record<string, unknown> | undefined) =>
      [...tTopics, 'all', total, filters] as const,
    detail: (id: number) => [...tTopics, 'detail', id] as const,
    statistics: () => [...tTopics, 'statistics'] as const,
  },

  tags: {
    all: tTags,
    list: () => [...tTags, 'list'] as const,
    byType: (type: string) => [...tTags, type] as const,
  },

  videos: {
    all: tVideos,
    page: (current: number, size: number, fileName: string) =>
      [...tVideos, 'page', current, size, fileName] as const,
    list: () => [...tVideos, 'list'] as const,
    detail: (id: number | string) =>
      [...tVideos, 'detail', id] as const,
  },

  procedures: {
    all: tProcedures,
    extensionsRoot: () => [...tProcedures, 'extensions'] as const,
    extensions: (params: Record<string, unknown>) =>
      [...tProcedures, 'extensions', params] as const,
    byExperiment: (
      experimentId: number | undefined,
      classExperimentId: number | undefined,
    ) => [...tProcedures, 'experiment', experimentId, classExperimentId] as const,
    detail: (procedureId: number | undefined, type: number | undefined) =>
      [...tProcedures, 'detail', procedureId, type] as const,
  },

  submissions: {
    all: tSubmissions,
    byClass: (classExperimentId: number | undefined) =>
      [...tSubmissions, 'class', classExperimentId] as const,
    detail: (submissionId: number) =>
      [...tSubmissions, 'detail', submissionId] as const,
  },

  attendance: {
    all: tAttendance,
    records: (courseId: string, experimentId: string) =>
      [...tAttendance, 'records', courseId, experimentId] as const,
    statistics: (courseId: string, experimentId: string) =>
      [...tAttendance, 'statistics', courseId, experimentId] as const,
    listByClassExperiment: (
      classExperimentId: number | undefined,
      classCode: string | undefined,
    ) => [...tAttendance, 'list', classExperimentId, classCode] as const,
  },

  classExperiment: {
    all: tClassExperiment,
    list: () => [...tClassExperiment, 'list'] as const,
    classes: (classExperimentId: number | undefined) =>
      [...tClassExperiment, 'classes', classExperimentId] as const,
    students: (classCode: string) =>
      [...tClassExperiment, 'students', classCode] as const,
    statistics: (classExperimentId: number | undefined) =>
      [...tClassExperiment, 'statistics', classExperimentId] as const,
    studentSubmissions: (classExperimentId: number | undefined) =>
      [...tClassExperiment, 'student-submissions', classExperimentId] as const,
    submissionDetail: (submissionId: number) =>
      [...tClassExperiment, 'submission-detail', submissionId] as const,
    studentProcedureCompletion: (
      studentUsername: string | undefined,
      classExperimentId: number | undefined,
    ) => [...tClassExperiment, 'student-procedure-completion', studentUsername, classExperimentId] as const,
    studentProcedureDetail: (
      studentUsername: string,
      procedureId: number,
      type: string,
      status: string,
    ) => [...tClassExperiment, 'student-procedure-detail', studentUsername, procedureId, type, status] as const,
    studentProcedureCompletedByType: (
      type: 'video' | 'data-collection' | 'topic',
      studentUsername: string | undefined,
      procedureId: number | undefined,
      courseId: string | undefined,
      experimentId: number | undefined,
    ) => [
      ...tClassExperiment,
      'student-procedure-completed',
      type,
      studentUsername,
      procedureId,
      courseId,
      experimentId,
    ] as const,
  },

  classroomQuiz: {
    all: tClassroomQuiz,
    statistics: (quizId: number | undefined) =>
      [...tClassroomQuiz, 'statistics', quizId] as const,
    studentDetail: (
      quizId: number | undefined,
      studentUsername: string | undefined,
    ) => [...tClassroomQuiz, 'student-detail', quizId, studentUsername] as const,
    history: (classExperimentId: number | undefined) =>
      [...tClassroomQuiz, 'history', classExperimentId] as const,
  },

  overview: {
    all: tOverview,
    courses: () => [...tOverview, 'courses'] as const,
    experiments: () => [...tOverview, 'experiments'] as const,
    classes: () => [...tOverview, 'classes'] as const,
    classExperiment: (
      startDate: string | undefined,
      endDate: string | undefined,
    ) => [...tOverview, 'class-experiment', startDate, endDate] as const,
  },

  students: {
    all: tStudents,
    list: () => [...tStudents, 'list'] as const,
  },

  users: {
    all: tUsers,
    page: (
      current: number,
      size: number,
      username: string | undefined,
      name: string | undefined,
      role: string | undefined,
      department: string | undefined,
      major: string | undefined,
    ) => [...tUsers, 'page', current, size, username, name, role, department, major] as const,
  },
} as const

export const studentKeys = {
  experiments: {
    all: sExperiments,
    detail: (
      experimentId: number | undefined,
      classCode: string | undefined,
    ) => [...sExperiments, 'detail', experimentId, classCode] as const,
  },

  procedureSubmissions: {
    all: sSubmissions,
    list: (
      courseId: string | undefined,
      experimentId: number | undefined,
    ) => [...sSubmissions, 'list', courseId, experimentId] as const,
    uncompleted: (
      courseId: string,
      experimentId: number,
      procedureId: number,
    ) => [...sSubmissions, 'uncompleted', courseId, experimentId, procedureId] as const,
    uncompletedDetail: (
      courseId: string | undefined,
      experimentId: number | undefined,
      procedureId: number | undefined,
    ) => [...sSubmissions, 'uncompleted-detail', courseId, experimentId, procedureId] as const,
    completedDetail: (
      courseId: string | undefined,
      experimentId: number | undefined,
      procedureId: number | undefined,
    ) => [...sSubmissions, 'completed-detail', courseId, experimentId, procedureId] as const,
  },

  courses: {
    all: sCourses,
    list: () => [...sCourses, 'list'] as const,
    sessions: () => [...sCourses, 'sessions'] as const,
    experiments: (courseId: string) =>
      [...sCourses, 'experiments', courseId] as const,
  },

  grades: {
    all: sGrades,
    list: () => [...sGrades, 'list'] as const,
    detail: (gradeId: number) => [...sGrades, 'detail', gradeId] as const,
  },

  attendance: {
    all: sAttendance,
    records: () => [...sAttendance, 'records'] as const,
    stats: () => [...sAttendance, 'stats'] as const,
  },

  quiz: {
    all: sQuiz,
    current: (classExperimentId: number | undefined) =>
      [...sQuiz, 'current', classExperimentId] as const,
    detail: (quizId: number | undefined) =>
      [...sQuiz, 'detail', quizId] as const,
    history: (classExperimentId: number | undefined) =>
      [...sQuiz, 'history', classExperimentId] as const,
  },
} as const

export const authKeys = {
  all: authRoot,
  currentUser: () => [...authRoot, 'current-user'] as const,
  userStatus: (username: string) =>
    [...authRoot, 'user-status', username] as const,
  wechatBindStatus: () => [...authRoot, 'wechat-bind-status'] as const,
} as const

export const sharedKeys = {
  video: {
    all: sharedVideo,
    download: (key: string) => [...sharedVideo, 'download', key] as const,
    play: (playKey: string) => [...sharedVideo, 'play', playKey] as const,
    playKey: (videoId: number | undefined) =>
      [...sharedVideo, 'play-key', videoId] as const,
  },
} as const
