import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Coins } from "lucide-react";
import api from "../services/api.service";
import HistoryTable from "./HistoryTable";
import HistoryFeed, { HistoryDate, type HistoryTimestamp } from "./HistoryFeed";
import StatePanel from "./UI/StatePanel";

interface Transaction {
  id: string;
  performedBy: { name: string; email: string; idNumber: string; uid: string } | null;
  amount: number;
  type: string;
  createdAt?: HistoryTimestamp;
}

interface FetchResponse {
  results: Transaction[];
  lastDocId: string | null;
  lastDocCreatedAt: string | null;
  hasMore: boolean;
}

export default function ReceivedHistory({ agencyId }: { agencyId: string | undefined }) {
  const query = useInfiniteQuery({
    queryKey: ["receivedHistory", agencyId],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<{ data: FetchResponse }>("/history/portal/received-topup-histories", {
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
  });
  const transactions = useMemo(() => query.data?.pages.flatMap((page) => page.results) ?? [], [query.data]);

  if (!agencyId) return <StatePanel variant="error" title="Agency account unavailable" description="Your account isn't linked to an agency. Please contact your administrator to access coin history." />;

  return (
    <HistoryFeed direction="incoming" count={transactions.length} amount={transactions.reduce((sum, row) => sum + Number(row.amount), 0)}
      isLoading={query.isLoading} isError={query.isError} isFetching={query.isFetching}
      isFetchingNextPage={query.isFetchingNextPage} isFetchNextPageError={query.isFetchNextPageError}
      hasNextPage={query.hasNextPage} onRefresh={() => { void query.refetch(); }} onLoadMore={() => { void query.fetchNextPage(); }}>
      <HistoryTable data={transactions} direction="incoming"
        searchText={(row) => `${row.id} ${row.performedBy?.name ?? ""} ${row.performedBy?.email ?? ""} ${row.performedBy?.idNumber ?? ""} ${row.type}`}
        searchPlaceholder="Search sender, reference or type..."
        emptyText="No incoming transfers yet"
        emptyDescription="Coins added to your agency will appear here with sender details, amounts and transfer dates."
        columns={[
          { key: "performedBy", label: "Sender", render: (row) => <div><p className="break-words text-sm font-semibold text-slate-800">{row.performedBy?.name || "Unknown sender"}</p><p className="mt-1 break-all text-xs text-slate-500">{row.performedBy?.email || "Email unavailable"}</p><p className="mt-1 max-w-56 break-all font-mono text-[10px] text-slate-500">Ref: {row.id}</p></div> },
          { key: "amount", label: "Received amount", render: (row) => <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 font-bold tabular-nums text-emerald-700"><Coins size={15} aria-hidden="true" />+{row.amount.toLocaleString()}<span className="text-[10px] font-medium">coins</span></span> },
          { key: "type", label: "Transfer type", render: (row) => <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs capitalize text-slate-600">{row.type?.replaceAll("_", " ") || "Incoming transfer"}</span> },
          { key: "createdAt", label: "Date & time", render: (row) => <HistoryDate value={row.createdAt} /> },
        ]}
      />
    </HistoryFeed>
  );
}
