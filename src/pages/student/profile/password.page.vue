<template>
  <MobileLayout title="修改密码">
    <Card>
      <template #content>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              新密码 <span class="text-red-500">*</span>
            </label>
            <Password
              v-model="formData.password"
              :feedback="false"
              toggleMask
              class="w-full"
              inputClass="w-full"
              placeholder="请输入新密码"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-medium text-slate-700">
              确认密码 <span class="text-red-500">*</span>
            </label>
            <Password
              v-model="formData.confirmPassword"
              :feedback="false"
              toggleMask
              class="w-full"
              inputClass="w-full"
              placeholder="请再次输入密码"
            />
          </div>

          <Button
            label="确认修改"
            type="submit"
            class="w-full"
            :loading="changePasswordMutation.isPending.value"
          />
        </form>
      </template>
    </Card>
  </MobileLayout>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Password from 'primevue/password'
import MobileLayout from '@/features/student/components/MobileLayout.vue'
import { toast } from '@/core/utils/toast'
import { useChangePassword } from '@/features/teacher/settings/hooks/useChangePassword'

const router = useRouter()
const changePasswordMutation = useChangePassword()

const formData = reactive({
  password: '',
  confirmPassword: '',
})

function handleSubmit() {
  if (!formData.password) {
    toast.warn('请输入新密码')
    return
  }

  if (formData.password !== formData.confirmPassword) {
    toast.warn('两次输入的密码不一致')
    return
  }

  changePasswordMutation.mutate(
    {
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    },
    {
      onSuccess: () => {
        toast.success('密码修改成功')
        router.push('/student/profile/settings')
      },
    },
  )
}
</script>
