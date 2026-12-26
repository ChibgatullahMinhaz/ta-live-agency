import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ArrowRight, Coins } from "lucide-react";
import api from "../services/api.service";
import HistoryTable from "./HistoryTable";
import HistoryFeed, { HistoryDate, type HistoryTimestamp } from "./HistoryFeed";
import StatePanel from "./UI/StatePanel";
import { useAuth } from "../provider/useAuth";

interface Transaction {
  id: string;
  to: string;
  amount: number;
  type: string;
  createdAt?: HistoryTimestamp;
  agencyBalanceBefore: number;
  agencyBalanceAfter: number;
  isRefunded: boolean;
}

interface FetchResponse {
  history: Transaction[];
  lastDocId: string | null;
  lastDocCreatedAt: string | null;
  hasMore: boolean;
}

export default function TopupHistory() {
  const { user } = useAuth();
  const agencyId = user?.agencyId;
  const query = useInfiniteQuery({
    queryKey: ["agencyTopupHistory", agencyId],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<{ data: FetchResponse }>("/history/agency/topup-histories", {
        params: {
          limit: 15,
          lastDocId: pageParam?.id,
          lastDocCreatedAt: pageParam?.createdAt,
        },
      });
      return data.data;
    },
    initialPageParam: null as { id: string; createdAt: string } | null,
    getNextPageParam: (lastPage) => lastPage.hasMore && lastPage.lastDocId && lastPage.lastDocCreatedAt
      ? { id: lastPage.lastDocId, createdAt: lastPage.lastDocCreatedAt } : undefined,
    enabled: !!agencyId,
    retry: 2,
    staleTime: 1000 * 60 * 2,
  });
  const transactions = useMemo(() => query.data?.pages.flatMap((page) => page.history) ?? [], [query.data]);

  if (!agencyId) return <StatePanel variant="error" title="Agency account unavailable" description="Your account isn't linked to an agency. Please contact your administrator to access coin history." />;

  return (
    <HistoryFeed direction="outgoing" count={transactions.length} amount={transactions.reduce((sum, row) => sum + Number(row.amount), 0)}
      isLoading={query.isLoading} isError={query.isError} isFetching={query.isFetching}
      isFetchingNextPage={query.isFetchingNextPage} isFetchNextPageError={query.isFetchNextPageError}
      hasNextPage={query.hasNextPage} onRefresh={() => { void query.refetch(); }} onLoadMore={() => { void query.fetchNextPage(); }}>
      <HistoryTable data={transactions} direction="outgoing"
        searchText={(row) => `${row.id} ${row.to} ${row.type} ${row.isRefunded ? "refunded" : ""}`}
        searchPlaceholder="Search recipient, reference or type..."
        emptyText="Your first top-up starts here"
        emptyDescription="Once you send coins to a user, the transaction and its wallet impact will appear here."
        columns={[
          { key: "to", label: "Recipient", render: (row) => <div><p className="break-all font-mono text-sm font-semibold text-slate-800">ID_{row.to}</p><p className="mt-1 max-w-56 break-all font-mono text-[10px] text-slate-500">Ref: {row.id}</p></div> },
          { key: "amount", label: "Top-up amount", render: (row) => <span className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 font-bold tabular-nums text-indigo-700"><Coins size={15} aria-hidden="true" />{row.amount.toLocaleString()}<span className="text-[10px] font-medium">coins</span></span> },
          { key: "agencyBalanceBefore", label: "Wallet balance", render: (row) => <div><div className="flex flex-wrap items-center gap-2 text-xs tabular-nums"><span className="text-slate-500">{row.agencyBalanceBefore.toLocaleString()}</span><ArrowRight size={13} aria-label="to" className="text-slate-400" /><span className="font-semibold text-slate-800">{row.agencyBalanceAfter.toLocaleString()}</span></div><p className={`mt-1 text-xs font-semibold tabular-nums ${row.agencyBalanceAfter < row.agencyBalanceBefore ? "text-rose-600" : "text-emerald-700"}`}>{row.agencyBalanceAfter > row.agencyBalanceBefore ? "+" : ""}{(row.agencyBalanceAfter - row.agencyBalanceBefore).toLocaleString()} coins</p></div> },
          { key: "type", label: "Details", render: (row) => <div className="flex flex-wrap gap-2"><span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs capitalize text-slate-600">{row.type?.replaceAll("_", " ") || "Top-up"}</span>{row.isRefunded && <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">Refunded</span>}</div> },
          { key: "createdAt", label: "Date & time", render: (row) => <HistoryDate value={row.createdAt} /> },
        ]}
      />
    </HistoryFeed>
  );
}
