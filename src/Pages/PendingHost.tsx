import React from "react";
import HostTable from "../Component/HostTable";
import { useInfiniteHostList } from "../Hooks/useHosts";
import { useAuth } from "../provider/useAuth";
import { Clock3 } from "lucide-react";
import StatePanel from "../Component/UI/StatePanel";

const PendingHost: React.FC = () => {
  const { user } = useAuth();
  const loadMoreRef = React.useRef<HTMLDivElement | null>(null);
  const limit = 10;
  const query = useInfiniteHostList(
    user?.agencyId as string,
    "pending",
    limit,
  );
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  React.useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  const { isLoading, refetch, isError, isFetching } = query;

  if (isLoading)
    return (
      <div className="p-10 text-center font-black uppercase text-slate-400 animate-pulse">
        Loading...
      </div>
    );
  if (isError)
    return (
      <StatePanel className="m-3 sm:m-6" variant="error" title="Applications couldn't be loaded"
        description="Your pending applications are unavailable right now. Check your connection and try again."
        action={{ label: "Try again", onClick: () => { void refetch(); }, pending: isFetching }} />
    );
  const hosts = query.data?.pages.flatMap((page) => page.hostApp) ?? [];

  if (!hosts?.length)
    return (
      <StatePanel className="m-3 sm:m-6" icon={Clock3}
        title="You're all caught up"
        description="There are no host applications waiting for review. New requests will appear here when hosts apply."
        action={{ label: "Check for updates", onClick: () => { void refetch(); }, pending: isFetching }} />
    );

  return (
    <div className="p-6">
      <HostTable hosts={hosts} refetch={refetch} title="Pending Hosts" type="pending" />
      <div ref={loadMoreRef} className="flex h-16 items-center justify-center">
        {query.isFetchingNextPage && (
          <p className="text-xs font-bold text-slate-400">Loading more applications...</p>
        )}
      </div>
    </div>
  );
};

export default PendingHost;
