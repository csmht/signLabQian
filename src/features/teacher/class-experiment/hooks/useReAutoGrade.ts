/**
 * 重新自动批改 Hook
 */

import { postApiTeacherProcedureSubmissionsClassExperimentsByClassExperimentIdReAutoGrade } from '@/core/api/generated'
import { useMutation } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/core/utils/toast'

export function useReAutoGrade() {
  return useMutation({
    mutationFn: (classExperimentId: number) =>
      postApiTeacherProcedureSubmissionsClassExperimentsByClassExperimentIdReAutoGrade({
        path: { classExperimentId },
        client,
      }),
    onSuccess: (res) => {
      const summary = res.data?.data
      if (summary) {
        toast.success(
          `重新批改完成：扫描 ${summary.scannedCount ?? 0} 份，自动批改 ${summary.reAutoGradedCount ?? 0} 份，跳过教师批改 ${summary.skippedTeacherGradedCount ?? 0} 份`,
        )
      } else {
        toast.success('重新批改完成')
      }
    },
  })
}
