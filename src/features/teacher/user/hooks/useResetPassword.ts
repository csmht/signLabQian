import { postApiAuthResetPassword } from "@/core/api/generated"
import client from "@/core/api/config"
import { useMutation } from "@tanstack/vue-query"
import { toast } from "@/core/utils/toast"

/**
 * 重置用户密码
 */
export function useResetPassword() {
  return useMutation({
    mutationFn: (usernames: string[]) =>
      postApiAuthResetPassword({
        body: usernames,
        client,
      }),
    onSuccess: () => {
      toast.success("密码重置成功")
    },
    onError: (error) => {
      toast.error(`密码重置失败：${error.message}`)
    },
  })
}
