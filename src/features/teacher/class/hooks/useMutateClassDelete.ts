import { deleteApiTeacherClassByClassCode } from "@/core/api/generated";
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

export function useDeleteClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof deleteApiTeacherClassByClassCode>) => {
      const response = await deleteApiTeacherClassByClassCode({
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
