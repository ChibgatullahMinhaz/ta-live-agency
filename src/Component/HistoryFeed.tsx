import type { ReactNode } from "react";
import dayjs from "dayjs";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Coins, Loader2, RefreshCw } from "lucide-react";
import StatePanel from "./UI/StatePanel";
import { formatNumber } from "../util/formatNumber";

export type HistoryTimestamp = string | number | { _seconds: number } | null;

export function HistoryDate({ value }: { value?: HistoryTimestamp }) {
  const date = value == null ? null : dayjs(typeof value === "object" ? value._seconds * 1000 : value);

  return (
    <div className="whitespace-nowrap">
      <p className="text-xs font-semibold text-slate-700">{date?.isValid() ? date.format("DD MMM, YYYY") : "Date unavailable"}</p>
      <p className="mt-1 text-[11px] text-slate-500">{date?.isValid() ? date.format("hh:mm A") : ""}</p>
    </div>
  );
}

interface HistoryFeedProps {
  direction: "incoming" | "outgoing";
  count: number;
  amount: number;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  hasNextPage: boolean;
  onRefresh: () => void;
  onLoadMore: () => void;
  children: ReactNode;
}

export default function HistoryFeed({
  direction, count, amount, isLoading, isError, isFetching, isFetchingNextPage,
  isFetchNextPageError, hasNextPage, onRefresh, onLoadMore, children,
}: HistoryFeedProps) {
  const incoming = direction === "incoming";
  const DirectionIcon = incoming ? ArrowDownLeft : ArrowUpRight;

  if (isLoading) return (
    <div role="status" aria-label="Loading transaction history" className="space-y-5">
      <span className="sr-only">Loading transaction history...</span>
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((key) => <div key={key} className="h-28 rounded-2xl border border-slate-200 bg-slate-100 motion-safe:animate-pulse" />)}
      </div>
      <div aria-hidden="true" className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        {[0, 1, 2, 3].map((key) => <div key={key} className="h-16 rounded-xl bg-slate-100 motion-safe:animate-pulse" />)}
      </div>
    </div>
  );

  if (isError && !count) return (
    <StatePanel variant="error" title="History couldn't be loaded"
      description="We couldn't retrieve your transactions. Check your connection, then try again."
      action={{ label: "Try again", onClick: onRefresh, pending: isFetching }} />
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-premium">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${incoming ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}><DirectionIcon size={22} aria-hidden="true" /></div>
          <div><p className="text-xs font-medium text-slate-500">Loaded transactions</p><p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900">{count.toLocaleString()}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-premium">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><Coins size={22} aria-hidden="true" /></div>
          <div className="min-w-0"><p className="text-xs font-medium text-slate-500">{incoming ? "Received" : "Top-up"} amount in loaded records</p><p className="mt-1 break-all text-2xl font-bold tabular-nums tracking-tight text-slate-900">{formatNumber(amount)} <span className="text-xs font-medium text-slate-500">coins</span></p></div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 pt-2">
        <div><h2 className="text-lg font-bold tracking-tight text-slate-900">{incoming ? "Incoming transfers" : "Top-up activity"}</h2><p className="mt-1 text-xs text-slate-500">Review transaction details below</p></div>
        <button type="button" onClick={onRefresh} disabled={isFetching} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60">
          <RefreshCw size={15} aria-hidden="true" className={isFetching ? "motion-safe:animate-spin" : ""} />{isFetching && !isFetchingNextPage ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      {isError && !isFetchNextPageError && <StatePanel compact variant="error" title="Couldn't refresh activity" description="Your previously loaded transactions are still shown below. Try refreshing again." action={{ label: "Retry refresh", onClick: onRefresh, pending: isFetching }} />}
      {children}
      {isFetchNextPageError && <StatePanel compact variant="error" title="Older activity couldn't be loaded" description="Your loaded transactions are still available. Try again to retrieve the next records." action={{ label: "Retry loading more", onClick: onLoadMore, pending: isFetching }} />}
      {hasNextPage && !isFetchNextPageError ? (
        <div className="flex flex-col items-center gap-3 border-t border-slate-200/70 pt-6">
          <button type="button" onClick={onLoadMore} disabled={isFetching} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white shadow-md shadow-slate-200 transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60">
            {isFetchingNextPage ? <Loader2 size={17} aria-hidden="true" className="motion-safe:animate-spin" /> : <ChevronDown size={17} aria-hidden="true" />}
            {isFetchingNextPage ? "Loading transactions..." : "Load older transactions"}
          </button>
          <p className="text-xs text-slate-500">Summary and search include loaded records only.</p>
        </div>
      ) : count > 0 && !isError ? <p className="py-3 text-center text-xs text-slate-500">You're up to date. All available transactions have been loaded.</p> : null}
    </div>
  );
}
