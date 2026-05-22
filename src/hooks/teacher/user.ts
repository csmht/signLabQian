import { computed, ref } from 'vue'
import {
  getApiExcelTemplateUsers,
  getApiAuthUser,
  postApiAuthResetPassword,
  postApiExcelImportUsers,
} from '@/core/api/generated'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import client from '@/core/api/config'
import { toast } from '@/utils/toast'
import { downloadFile } from '@/utils/file'
import { teacherKeys } from '@/hooks/keys'

export function useDownloadUserTemplate() {
  return useMutation({
    mutationFn: async () => {
      const response = await getApiExcelTemplateUsers({
        client, responseType: 'blob',
        headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      })
      if (!(response.data instanceof Blob)) throw new Error('返回数据不是有效的文件格式')
      return response.data
    },
    onSuccess: (blob) => { downloadFile(blob, '用户导入模板.xlsx'); toast.success('模板文件已下载') },
  })
}

export function useQueryUserPage(initial: {
  current?: number; size?: number; username?: string; name?: string; role?: string; department?: string; major?: string
}) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const username = ref(initial.username)
  const name = ref(initial.name)
  const role = ref(initial.role)
  const department = ref(initial.department)
  const major = ref(initial.major)
  const query = useQuery({
    queryKey: computed(() => teacherKeys.users.page(current.value, size.value, username.value, name.value, role.value, department.value, major.value)),
    queryFn: () => getApiAuthUser({ query: { current: current.value, size: size.value, username: username.value, name: name.value, role: role.value, department: department.value, major: major.value }, client }),
    select: (response) => response.data?.data,
  })
  const users = computed(() => query.data.value?.records || [])
  const total = computed(() => query.data.value?.total || 0)
  return { current, size, username, name, role, department, major, users, total, query }
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (usernames: string[]) => postApiAuthResetPassword({ body: usernames, client }),
    onSuccess: () => { toast.success('密码重置成功') },
    onError: (error: Error) => { toast.error(`密码重置失败：${error.message}`) },
  })
}

export function useImportUsersByExcel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => postApiExcelImportUsers({ body: { file }, client }),
    onSuccess: (response) => {
      const detail = response.data?.data as string | undefined
      toast.success(detail || '用户导入成功')
      queryClient.invalidateQueries({ queryKey: teacherKeys.users.all })
    },
    onError: (error: Error) => { toast.error(`导入失败：${error.message}`) },
  })
}
