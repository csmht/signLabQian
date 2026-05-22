import { ref } from "vue"
import { useRouter } from "vue-router"
import { useMutation, useQuery } from "@tanstack/vue-query"
import {
  postApiAuthLogin,
  postApiWechatLogin,
  getApiAuthCheckUserStatusByUsername,
  getApiWechatBindStatus,
} from "@/core/api/generated"
import type { LoginResponse } from "@/core/api/generated"
import { client } from "@/core/api/config"
import { toast } from "@/utils/toast"
import { TokenManager } from "@/core/entity/TokenManager"
import { UserManager } from "@/core/entity/UserManager"
import { authKeys } from "@/hooks/keys"

function isRoleValid(role?: string): role is "teacher" | "student" | "admin" {
  return role === "teacher" || role === "student" || role === "admin"
}
const saveAuthData = (data: LoginResponse | undefined): boolean => {
  if (!data) {
    toast.error('登录失败：服务器响应异常')
    return false
  }

  if (!data.token) {
    toast.error('登录失败：缺少认证令牌')
    return false
  }

  if (!data.role) {
    toast.error('登录失败：缺少用户角色')
    return false
  }

  TokenManager.setToken(data.token)
  if (!isRoleValid(data.role)) {
    toast.error('登录失败：未知的用户角色')
    return false
  }
  UserManager.setUserInfo({
    userId: data.userId,
    username: data.username,
    name: data.name,
    role: data.role,
  })
  toast.success('登录成功')
  return true
}

export function useLoginMutation() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await postApiAuthLogin({
        client,
        body: {
          username: credentials.username,
          password: credentials.password,
        },
      })
      return response.data?.data
    },
    onSuccess: (data) => {
      if (!saveAuthData(data)) {
        return
      }
      router.push('/')
    },
  })
}

export function useWechatLoginMutation() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (code: string) => {
      const response = await postApiWechatLogin({
        client,
        query: {
          code,
        },
      })
      return response.data?.data
    },
    onSuccess: (data) => {
      if (!saveAuthData(data)) {
        return
      }
      router.push('/')
    },
  })
}

export function useLogin() {
  const username = ref("")
  const password = ref("")
  const wechatCode = ref("")

  const loginMutation = useLoginMutation()
  const wechatLoginMutation = useWechatLoginMutation()

  const handleLogin = async () => {
    if (!username.value) {
      toast.warn("请输入用户名")
      return
    }

    if (!password.value) {
      toast.warn("请输入密码")
      return
    }

    loginMutation.mutate({
      username: username.value,
      password: password.value,
    })
  }

  const handleWechatLogin = (code: string) => {
    wechatCode.value = code
    wechatLoginMutation.mutate(code)
  }

  return {
    username,
    password,
    isPending: loginMutation.isPending,
    wechatCode,
    handleLogin,
    handleWechatLogin,
  }
}

export function useUserStatus(username: string) {
  return useQuery({
    queryKey: authKeys.userStatus(username),
    queryFn: async () => {
      const response = await getApiAuthCheckUserStatusByUsername({
        client,
        path: {
          username: username,
        },
      })
      return response.data?.data
    },
    enabled: !!username,
  })
}

export function useWeChatBindStatus() {
  return useQuery({
    queryKey: authKeys.wechatBindStatus(),
    queryFn: async () => {
      const response = await getApiWechatBindStatus({
        client,
      })
      return response.data?.data
    },
  })
}
