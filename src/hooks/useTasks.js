import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { getTasks } from "../services/apiTasks";

export function useTasks() {
  const { user } = useAuth();

  const {
    data: tasks = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["tasks", user.id],
    queryFn: getTasks,
  });

  return { tasks, isLoading: isPending, error };
}
