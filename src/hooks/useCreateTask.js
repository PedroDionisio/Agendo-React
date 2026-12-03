import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createTask as createTaskApi } from "../services/apiTasks";

export function useCreateTask() {
  const queryClient = useQueryClient();

  const { mutate: createTask, isPending: isCreating } = useMutation({
    mutationFn: createTaskApi,
    onSuccess: async () => {
      toast.success("Tarefa criada.");
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      return queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { createTask, isCreating };
}
