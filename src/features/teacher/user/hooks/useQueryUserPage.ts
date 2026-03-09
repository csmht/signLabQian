import { getApiAuthUser } from "@/core/api/generated"
import client from "@/core/api/config"
import { useQuery } from "@tanstack/vue-query"
import { computed, ref } from "vue"

/**
 * 分页查询用户列表
 */
export function useQueryUserPage(initial: {
  current?: number
  size?: number
  username?: string
  name?: string
  role?: string
  department?: string
  major?: string
}) {
  const current = ref(initial.current || 1)
  const size = ref(initial.size || 10)
  const username = ref(initial.username)
  const name = ref(initial.name)
  const role = ref(initial.role)
  const department = ref(initial.department)
  const major = ref(initial.major)

  const query = useQuery({
    queryKey: computed(() => [
      "users",
      current.value,
      size.value,
      username.value,
      name.value,
      role.value,
      department.value,
      major.value,
    ]),
    queryFn: () =>
      getApiAuthUser({
        query: {
          current: current.value,
          size: size.value,
          username: username.value,
          name: name.value,
          role: role.value,
          department: department.value,
          major: major.value,
        },
        client,
      }),
    select: (response) => response.data?.data,
  })

  const users = computed(() => query.data.value?.records || [])
  const total = computed(() => query.data.value?.total || 0)

  return {
    current,
    size,
    username,
    name,
    role,
    department,
    major,
    users,
    total,
    query,
  }
}
