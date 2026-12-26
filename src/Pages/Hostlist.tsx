import React from "react";
import { useInfiniteHostList } from "../Hooks/useHosts";
import HostTable from "../Component/HostTable";
import { useAuth } from "../provider/useAuth";
import { UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatePanel from "../Component/UI/StatePanel";

const HostList: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const loadMoreRef = React.useRef<HTMLDivElement | null>(null);
  const limit = 10;

  const query = useInfiniteHostList(
    user?.agencyId as string,
    "approved",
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

  const { isLoading, isError, refetch, isRefetching } = query;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Header Skeleton */}
        <div className="h-10 w-48 bg-slate-200 animate-pulse rounded-lg" />

        {/* Table Skeleton */}
        <div className="bg-white rounded-[2.5rem] shadow-premium border border-slate-50 overflow-hidden">
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 bg-slate-100 rounded animate-pulse" />
                  <div className="h-3 w-1/4 bg-slate-50 rounded animate-pulse" />
                </div>
                <div className="w-20 h-8 bg-slate-100 rounded-xl animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <StatePanel
        className="m-3 sm:m-6"
        variant="error"
        title="Hosts couldn't be loaded"
        description="We couldn't retrieve your approved hosts. Check your connection and give it another try."
        action={{ label: "Try again", onClick: () => { void refetch(); }, pending: isRefetching }}
      />
    );
  }
  const hosts = query.data?.pages.flatMap((page) => page.hostApp) ?? [];

  if (!hosts || hosts.length === 0) {
    return (
      <StatePanel
        className="m-3 sm:m-6"
        icon={UserCheck}
        title="Your roster starts here"
        description="Approved hosts will appear here. Review pending applications to build your agency's roster."
        action={{ label: "Review pending hosts", onClick: () => navigate("/host/pending") }}
      />
    );
  }
  
  return (
    <div className="p-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <HostTable
        hosts={hosts}
        refetch={refetch}
        title="Approved Hosts"
        type="approved"
      />
      <div ref={loadMoreRef} className="flex h-16 items-center justify-center">
        {query.isFetchingNextPage && (
          <p className="text-xs font-bold text-slate-400">Loading more hosts...</p>
        )}
      </div>
    </div>
  );
};

export default HostList;
