import { postApiTeacherClass, putApiTeacherClassByClassCode } from "@/core/api/generated";
import type { GetFirstParamsType } from "@/core/utils/typeUtils";
import { useMutation, useQueryClient, type QueryClient } from "@tanstack/vue-query";
import client from "@/core/api/config";

function invalidateClassQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({
    queryKey: ["classes-page"],
  });
  queryClient.invalidateQueries({
    queryKey: ["classes-all"],
  });
  queryClient.invalidateQueries({
    queryKey: ["class-by-code"],
  });
}

export function useCreateClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof postApiTeacherClass>) => {
      const response = await postApiTeacherClass({
        ...params,
        client,
      });
      return response.data?.data;
    },
    onSuccess: () => {
      invalidateClassQueries(queryClient);
    },
  });
}

export function useUpdateClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof putApiTeacherClassByClassCode>) => {
      const response = await putApiTeacherClassByClassCode({
        ...params,
        client,
      });
      return response.data?.data;
    },
    onSuccess: () => {
      invalidateClassQueries(queryClient);
    },
  });
}
