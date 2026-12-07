import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { getTaskByShortId } from "../services/apiTasks";

export function useTaskByShortId(shortId, enabled) {
  const { user } = useAuth();

  const {
    data = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["tasks", user.id, "by-short-id", shortId],
    queryFn: () => getTaskByShortId(shortId),
    enabled,
  });

  return { tasks: data, isLoading: enabled && isPending, error };
}
