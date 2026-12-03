import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { updateTask as updateTaskApi } from "../services/apiTasks";

export function useUpdateTask() {
  const queryClient = useQueryClient();

  const { mutate: updateTask, isPending: isUpdating } = useMutation({
    mutationFn: ({ taskId, changes }) => updateTaskApi(taskId, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
    onError: (err) => toast.error(err.message),
  });

  return { updateTask, isUpdating };
}
