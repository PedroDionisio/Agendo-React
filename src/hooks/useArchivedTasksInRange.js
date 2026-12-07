import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { getArchivedTasksInRange } from "../services/apiTasks";

export function useArchivedTasksInRange(range) {
  const { user } = useAuth();

  const { data = [] } = useQuery({
    queryKey: ["tasks", user.id, "calendar-archive", range],
    queryFn: () => getArchivedTasksInRange(range.from, range.to),
    enabled: Boolean(range),
  });

  return data;
}
