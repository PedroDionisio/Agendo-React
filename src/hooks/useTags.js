import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { getTags } from "../services/apiTags";

export function useTags() {
  const { user } = useAuth();

  const {
    data: tags = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["tags", user.id],
    queryFn: getTags,
    staleTime: Infinity,
  });

  return { tags, isLoading: isPending, error };
}
