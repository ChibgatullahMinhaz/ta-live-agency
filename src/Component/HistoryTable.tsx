import { useEffect, useState, type ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, LayoutGrid, Search, TableProperties, X } from "lucide-react";
import StatePanel from "./UI/StatePanel";

interface HistoryColumn<T> {
  key: keyof T;
  label: string;
  render: (row: T) => ReactNode;
}

interface HistoryTableProps<T extends { id: string }> {
  data: T[];
  columns: HistoryColumn<T>[];
  direction: "incoming" | "outgoing";
  searchText: (row: T) => string;
  searchPlaceholder: string;
  emptyText: string;
  emptyDescription: string;
}

export default function HistoryTable<T extends { id: string }>({
  data, columns, direction, searchText, searchPlaceholder, emptyText, emptyDescription,
}: HistoryTableProps<T>) {
  const [viewMode, setViewMode] = useState<"table" | "card">(() => window.matchMedia("(min-width: 1024px)").matches ? "table" : "card");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewMode = (event: MediaQueryListEvent) => setViewMode(event.matches ? "table" : "card");
    mediaQuery.addEventListener("change", updateViewMode);
    return () => mediaQuery.removeEventListener("change", updateViewMode);
  }, []);

  const filtered = data.filter((row) => searchText(row).toLowerCase().includes(search.trim().toLowerCase()));
  const DirectionIcon = direction === "incoming" ? ArrowDownLeft : ArrowUpRight;

  if (!data.length) return <StatePanel eyebrow="Transaction history" title={emptyText} description={emptyDescription} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="search"
            aria-label={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
          />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500"><X size={16} /></button>}
        </div>
        <div className="flex items-center justify-between gap-4">
          <span role="status" className="text-xs text-slate-500">{filtered.length} of {data.length} loaded</span>
          <div role="group" aria-label="History view" className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {([{ mode: "table", icon: TableProperties, label: "Table view" }, { mode: "card", icon: LayoutGrid, label: "Card view" }] as const).map(({ mode, icon: Icon, label }) => (
              <button key={mode} type="button" onClick={() => setViewMode(mode)} aria-label={label} title={label} aria-pressed={viewMode === mode} className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${viewMode === mode ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"}`}><Icon size={18} /></button>
            ))}
          </div>
        </div>
      </div>
      <p className="text-xs leading-5 text-slate-500">Search covers loaded transactions only. Load more below to include older activity.</p>

      {!filtered.length ? (
        <StatePanel icon={Search} title="No matching transactions" description="Try a different name, ID or transaction type. Only loaded records are included in this search." action={{ label: "Clear search", onClick: () => setSearch("") }} />
      ) : viewMode === "table" ? (
        <div role="region" aria-label="Transaction table, scroll horizontally for more details" tabIndex={0} className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-premium focus-visible:outline-2 focus-visible:outline-indigo-500 custom-scrollbar">
          <table className="w-full min-w-[760px] text-left">
            <caption className="sr-only">{direction === "incoming" ? "Received coin transactions" : "Agency top-up transactions"}</caption>
            <thead className="border-b border-slate-200/70 bg-slate-50/80"><tr>
              {columns.map((column) => <th scope="col" key={String(column.key)} className="px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{column.label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => <tr key={row.id} className="transition-colors hover:bg-indigo-50/30">
                {columns.map((column) => <td key={String(column.key)} className="px-5 py-5 text-sm text-slate-700">{column.render(row)}</td>)}
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row) => (
            <article key={row.id} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-premium">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <DirectionIcon size={16} aria-hidden="true" className={direction === "incoming" ? "text-emerald-600" : "text-indigo-600"} />
                <h3 className="text-xs font-semibold text-slate-600">{direction === "incoming" ? "Incoming transfer" : "Agency top-up"}</h3>
              </div>
              <dl className="space-y-4 p-5">
                {columns.map((column) => <div key={String(column.key)} className="min-w-0">
                  <dt className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{column.label}</dt>
                  <dd className="break-words text-sm text-slate-800">{column.render(row)}</dd>
                </div>)}
              </dl>
              <div className="border-t border-dashed border-slate-200 px-5 py-3">
                <p className="break-all font-mono text-[10px] leading-5 text-slate-500">Ref: {row.id}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
