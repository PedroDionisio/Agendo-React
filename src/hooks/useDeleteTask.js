import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { deleteTask as deleteTaskApi } from "../services/apiTasks";

export function useDeleteTask() {
  const queryClient = useQueryClient();

  const { mutate: deleteTask, isPending: isDeleting } = useMutation({
    mutationFn: deleteTaskApi,
    onSuccess: () => {
      toast.success("Tarefa apagada.");
      return queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { deleteTask, isDeleting };
}
