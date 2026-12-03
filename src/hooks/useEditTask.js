import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { editTask as editTaskApi } from "../services/apiTasks";

export function useEditTask() {
  const queryClient = useQueryClient();

  const { mutate: editTask, isPending: isEditing } = useMutation({
    mutationFn: ({ taskId, values }) => editTaskApi(taskId, values),
    onSuccess: () => {
      toast.success("Tarefa guardada.");
      return queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { editTask, isEditing };
}
