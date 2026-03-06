import {  unref, computed, ref } from "vue";
import { postApiTeacherClassByClassCodeStudents } from "@/core/api/generated";
import { useQuery } from "@tanstack/vue-query";
import client from "@/core/api/config";

/**
 * 查询班级学生列表
 *
 * @param classCode - 班级代码
 * @param initial - 初始分页参数
 * @returns 学生列表查询结果
 */
export function useQueryStudentList(initial: {
  current?: number;
  size?: number;
  classCode?: string;
  pageable?: boolean;
}) {
  const current = ref(initial.current || 1);
  const size = ref(initial.size || 10);
  const searchKeyword = ref<string>("");
  const classCode = ref(initial.classCode??'');
  const pageable = ref(initial.pageable ?? true);
  const query = useQuery({
    queryKey: computed(() => [
      "student-list",
      unref(classCode),
      current.value,
      size.value,
      searchKeyword.value,
    ]),
    queryFn: () =>
      postApiTeacherClassByClassCodeStudents({
        path: { classCode: unref(classCode)! },
        body: {
          current: current.value,
          size: size.value,
          studentUsername: searchKeyword.value || undefined,
          pageable: pageable.value,
        },
        client, // ✅ 传入自定义 client
      }),
    select: (response) => ({
      records: response.data?.data?.records || [],
      total: response.data?.data?.total || 0,
    }),
    enabled: computed(() => Boolean(unref(classCode))),
  });

  return {
    current,
    size,
    searchKeyword,
    students: computed(() => query.data.value?.records || []),
    total: computed(() => query.data.value?.total || 0),
    isLoading: query.isLoading,
    classCode,
    pageable,
    query,
  };
}
