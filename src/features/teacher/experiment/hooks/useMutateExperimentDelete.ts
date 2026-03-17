import { deleteApiTeacherExperimentsByExperimentId } from "@/core/api/generated";
import type { GetFirstParamsType } from "@/core/utils/typeUtils";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import client from "@/core/api/config";

export function useDeleteExperiment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: GetFirstParamsType<typeof deleteApiTeacherExperimentsByExperimentId>) => {
      const response = await deleteApiTeacherExperimentsByExperimentId({
        ...params,
        client,
      });
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["experiments"],
      });
      queryClient.invalidateQueries({
        queryKey: ["experiments-page"],
      });
      queryClient.invalidateQueries({
        queryKey: ["experiments-all"],
      });
    },
  });
}
