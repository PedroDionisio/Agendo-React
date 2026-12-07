import { useInfiniteQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { getArchivedTasks } from "../services/apiTasks";

export function useArchivedTasks(filters) {
  const { user } = useAuth();

  const {
    data,
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["tasks", user.id, "archive", filters],
    queryFn: ({ pageParam }) =>
      getArchivedTasks({ ...filters, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.tasks.length, 0);
      return loaded < lastPage.total ? pages.length : undefined;
    },
  });

  return {
    tasks: data?.pages.flatMap((page) => page.tasks) ?? [],
    total: data?.pages[0]?.total ?? 0,
    isLoading: isPending,
    error,
    loadMore: fetchNextPage,
    hasMore: Boolean(hasNextPage),
    isLoadingMore: isFetchingNextPage,
  };
}
