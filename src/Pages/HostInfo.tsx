import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  TrendingUp,
  Video,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Search,
  TableProperties,
} from "lucide-react";
import { useHostInfo } from "../Hooks/useHostInfo";
import type { HostPerformance } from "../Hooks/useHostInfo";

const formatAmount = (amount?: number) => (amount ?? 0).toLocaleString();

const getHostName = (host: HostPerformance) =>
  host.displayName || host.user?.displayName || "Host";

const getHostAvatar = (host: HostPerformance) =>
  host.photoUrl ||
  host.photoURL ||
  host.avatar ||
  host.profileImage ||
  host.selfieUrl ||
  host.user?.photoUrl ||
  host.user?.photoURL ||
  host.user?.avatar ||
  host.user?.profileImage ||
  host.user?.selfieUrl;

const HostAvatar = ({ host, size = "h-10 w-10" }: { host: HostPerformance; size?: string }) => {
  const [hasImageError, setHasImageError] = useState(false);
  const name = getHostName(host);
  const avatarUrl = getHostAvatar(host);

  if (!avatarUrl || hasImageError) {
    return (
      <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-black text-slate-600`} aria-label={`${name} avatar`}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return <img src={avatarUrl} className={`${size} shrink-0 rounded-full border border-slate-100 object-cover`} alt={name} onError={() => setHasImageError(true)} />;
};

const HostInfo = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"table" | "card">(() =>
    window.matchMedia("(min-width: 1024px)").matches ? "table" : "card",
  );
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewMode = (event: MediaQueryListEvent) => setViewMode(event.matches ? "table" : "card");
    mediaQuery.addEventListener("change", updateViewMode);
    return () => mediaQuery.removeEventListener("change", updateViewMode);
  }, []);
  const {
    changePage,
    currentDayValue,
    currentPage,
    hosts,
    isError,
    isFetching,
    isLoading,
    limit,
    meta,
    monthName,
    searchTerm,
    updateSearch,
    yearNum,
  } = useHostInfo();

  if (isError) {
    return (
      <div className="p-10 text-center text-rose-500 font-black text-[10px] uppercase tracking-widest bg-rose-50 rounded-2xl mx-6 mt-6">
        Sync Error: Check Connection or API Permissions
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen p-3 sm:p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900 rounded-2xl text-white shadow-lg">
              <TrendingUp size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase leading-none">
                Live Performance
              </h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                Real-time Analytics • {monthName} {yearNum}
              </p>
            </div>
          </div>

          <div className="flex gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
            <div className="px-4 py-1.5 text-center">
              <span className="block text-[8px] font-black text-slate-400 uppercase">
                Day Value
              </span>
              <span className="text-slate-900 font-black text-sm">
                +{currentDayValue}
              </span>
            </div>
          </div>
        </div>

        {/* Search & Meta */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center mb-6">
          <div className="relative max-w-sm w-full">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
              size={18}
            />
            <input
              type="text"
              placeholder="Search Host ID or Name..."
              value={searchTerm}
              onChange={(event) => updateSearch(event.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-100 rounded-2xl text-[11px] font-bold uppercase shadow-sm outline-none focus:ring-2 focus:ring-slate-900/5 transition-all"
            />
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {isFetching && !isLoading && (
              <span className="text-[10px] font-bold text-slate-400 animate-pulse">
                REFRESHING...
              </span>
            )}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Show table view"
                title="Table view"
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "table" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
              >
                <TableProperties size={18} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("card")}
                aria-label="Show card view"
                title="Card view"
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "card" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* --- Table Section --- */}
        {viewMode === "table" ? (
          <div className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
            <table className="w-full text-left table-auto">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="w-48 px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest sm:w-56">
                    Host
                  </th>
                  <th className="px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Identity
                  </th>
                  <th className="px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Days/Time
                  </th>
                  <th className="px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Reward
                  </th>
                  <th className="px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Receiving
                  </th>
                  <th className="px-4 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Bonus
                  </th>
                  <th className="px-6 py-5 text-right text-[9px] font-black text-slate-900 uppercase tracking-widest">
                    Total Score
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">
                {isLoading
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={7} className="px-6 py-6">
                          <div className="h-8 bg-slate-50 rounded-xl w-full" />
                        </td>
                      </tr>
                    ))
                  : hosts.map((host, index) => (
                      <tr
                        key={host.userId}
                        onClick={() => navigate(`/host/list/${host.userId}`)}
                        className="hover:bg-slate-50/50 transition-all cursor-pointer group"
                      >
                        {/* Host Info */}
                        <td className="w-48 px-4 py-3 sm:w-56">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative h-9 w-9 flex-shrink-0">
                              <HostAvatar host={host} size="h-9 w-9" />
                              <div
                                className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-sm ${host.hostType === "video" ? "bg-rose-500" : "bg-blue-500"}`}
                              >
                                {host.hostType === "video" ? <Video size={10} className="text-white" /> : <Mic size={10} className="text-white" />}
                              </div>
                            </div>
                            <div className="min-w-0">
                              <p className="mb-1 truncate text-sm font-bold leading-none text-gray-700" title={host.displayName || host.user?.displayName || "N/A"}>
                                {host.displayName || host.user?.displayName || "N/A"}
                              </p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                                Rank #{(currentPage - 1) * limit + index + 1}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Identity */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-700 tracking-tighter">
                              {host.displayId || host.idNumber || "N/A"}
                            </span>
                            <span className="text-[9px] font-bold text-indigo-500 uppercase">
                              ID: {host.agencyCode || "N/A"}
                            </span>
                            <span className="max-w-36 truncate text-[9px] font-bold text-slate-400" title={host.email}>
                              {host.email || host.userId}
                            </span>
                          </div>
                        </td>

                        {/* Days/Time */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col">
                            <span className="text-[11px] font-black text-slate-800">
                              {host.stats?.days ?? 0}D
                            </span>
                            <span className="text-[9px] font-bold text-slate-300">
                              {((host.stats?.totalMinutes ?? 0) / 60).toFixed(1)}H
                            </span>
                          </div>
                        </td>

                        {/* Stats Columns */}
                        <td className="px-4 py-4 text-center text-[10px] font-black text-indigo-600">
                          {formatAmount(host.totalReward)}
                        </td>
                        <td className="px-4 py-4 text-center text-[10px] font-black text-orange-600">
                          {formatAmount(host.receiving)}
                        </td>
                        <td className="px-4 py-4 text-center text-[10px] font-black text-emerald-600">
                          +{formatAmount(host.bonus)}
                        </td>

                        {/* Total */}
                        <td className="px-6 py-4 text-right">
                          <span className="inline-block px-4 py-2 bg-slate-900 text-white rounded-xl text-[11px] font-black shadow-md">
                            {formatAmount(host.finalTotal)}
                          </span>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>

            {/* Empty State */}
            {!isLoading && hosts.length === 0 && (
              <div className="p-20 text-center text-slate-300 font-bold text-[10px] uppercase tracking-[0.2em]">
                No Host Records Available
              </div>
            )}
            </div>

          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-52 animate-pulse rounded-2xl border border-slate-100 bg-white" />
                ))
              : hosts.map((host, index) => (
                  <button
                    key={host.userId}
                    type="button"
                    onClick={() => navigate(`/host/list/${host.userId}`)}
                    className="rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition-colors hover:border-slate-300"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <HostAvatar host={host} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-800">{host.displayName || host.user?.displayName || "N/A"}</p>
                        <p className="truncate text-[10px] font-bold text-slate-400" title={host.email || host.userId}>
                          ID: {host.displayId || host.idNumber || "N/A"} · Rank #{(currentPage - 1) * limit + index + 1} · {host.email || host.userId}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-center">
                      <div><p className="text-[9px] font-bold uppercase text-slate-400">Days / Time</p><p className="mt-1 text-xs font-black text-slate-800">{host.stats?.days ?? 0}D / {((host.stats?.totalMinutes ?? 0) / 60).toFixed(1)}H</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-slate-400">Reward</p><p className="mt-1 text-xs font-black text-indigo-600">{formatAmount(host.totalReward)}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-slate-400">Receiving</p><p className="mt-1 text-xs font-black text-orange-600">{formatAmount(host.receiving)}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-slate-400">Bonus</p><p className="mt-1 text-xs font-black text-emerald-600">+{formatAmount(host.bonus)}</p></div>
                    </div>
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2 text-white"><span className="text-[9px] font-bold uppercase">Total Score</span><span className="text-sm font-black">{formatAmount(host.finalTotal)}</span></div>
                  </button>
                ))}
            {!isLoading && hosts.length === 0 && <div className="col-span-full rounded-2xl border border-slate-100 bg-white p-20 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">No Host Records Available</div>}
          </div>
        )}

        {/* --- Pagination Footer --- */}
        {!isLoading && meta && meta.totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/50 px-8 py-6 sm:flex-row">
            <div className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:text-left">
              Page {currentPage} of {meta.totalPages} • Total {meta.totalItems} Hosts
            </div>
            <div className="flex items-center gap-2">
                <button
                  onClick={() => changePage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 disabled:opacity-20 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() => changePage(currentPage + 1)}
                  disabled={currentPage === meta.totalPages}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 disabled:opacity-20 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                >
                  <ChevronRight size={18} />
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HostInfo;
