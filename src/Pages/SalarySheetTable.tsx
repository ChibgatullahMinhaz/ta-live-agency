import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Calendar,
  Wallet,
  Video,
  Mic,
  AlertCircle,
  LayoutGrid,
  TableProperties,
} from "lucide-react";
import { useAuth } from "../provider/useAuth";
import { getSalaryReport } from "../services/salary.service";

// Types
interface SalaryData {
  id: string;
  userId: string;
  idNumber: string;
  selfieUrl?: string;
  hostType?: "Video" | "Audio" | "video" | "mic";
  user?: {
    displayName?: string;
    photoUrl?: string;
  };
  day?: number;
  time?: number;
  receiving?: number;
  totalReward?: number;
  bonus?: number;
  diamondBonus?: number;
  finalTotal?: number;
  netSalary?: number;
  salaryStatus?: string;
}

const SalarySheetTable = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"table" | "card">(() =>
    window.matchMedia("(min-width: 1024px)").matches ? "table" : "card",
  );
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewMode = (event: MediaQueryListEvent) => {
      setViewMode(event.matches ? "table" : "card");
    };

    mediaQuery.addEventListener("change", updateViewMode);
    return () => mediaQuery.removeEventListener("change", updateViewMode);
  }, []);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["salaryReport", user?.agencyId, selectedDate, searchTerm, page],
    queryFn: () =>
      getSalaryReport({
        agencyId: user?.agencyId || "",
        date: selectedDate,
        searchTerm: searchTerm,
        page: page,
        limit: 15,
      }),
    enabled: !!user?.agencyId,
    staleTime: 1000 * 60 * 5,
  });

  const reportData: SalaryData[] = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="p-4 sm:p-8 bg-[#FBFCFE] min-h-screen font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8 bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
              <Wallet size={28} className="text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight">
                Host Salary Sheet
              </h1>
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mt-1">
                Agency: {user?.agencyId || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/10">
            <Calendar size={16} className="text-slate-400 ml-2" />
            <input
              type="month"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setPage(1); // Reset page on date change
              }}
              className="bg-transparent font-black text-xs uppercase outline-none cursor-pointer pr-4 text-white"
            />
          </div>
        </div>

        {/* Search & Meta */}
        <div className="flex flex-col justify-between gap-3 mb-6 sm:flex-row sm:items-center">
          <div className="relative max-w-sm w-full">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
              size={18}
            />
            <input
              type="text"
              placeholder="Search Host ID or Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-100 rounded-2xl text-[11px] font-bold uppercase shadow-sm outline-none focus:ring-2 focus:ring-slate-900/5 transition-all"
            />
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {isFetching && !isLoading && <span className="text-[10px] font-bold text-slate-400 animate-pulse">REFRESHING...</span>}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button type="button" onClick={() => setViewMode("table")} aria-label="Show table view" title="Table view" className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "table" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}><TableProperties size={18} /></button>
              <button type="button" onClick={() => setViewMode("card")} aria-label="Show card view" title="Card view" className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${viewMode === "card" ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}><LayoutGrid size={18} /></button>
            </div>
          </div>
        </div>

        {/* Table Container */}
        {viewMode === "table" ? (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-50">
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Host
                  </th>
                  <th className="px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Day/Time
                  </th>
                  <th className="px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Reward
                  </th>
                  <th className="px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Receiving
                  </th>
                  <th className="px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Bonus
                  </th>
                  <th className="px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                    Final Total
                  </th>
                  <th className="px-4 py-5 text-right text-[10px] font-black text-slate-900 uppercase tracking-widest">
                    Net Salary
                  </th>
                  <th className="px-6 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="p-6">
                        <div className="h-10 bg-slate-100 rounded-xl w-full" />
                      </td>
                    </tr>
                  ))
                ) : isError ? (
                  <tr>
                    <td colSpan={8} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-2 text-rose-500">
                        <AlertCircle size={32} />
                        <p className="text-xs font-bold uppercase">
                          Failed to load data
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : reportData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-20 text-center text-slate-400 font-bold uppercase text-[10px]"
                    >
                      No data found for this period
                    </td>
                  </tr>
                ) : (
                  reportData.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/30 transition-colors group"
                    >
                      <td className="p-4 flex items-center gap-3">
                        <div className="relative w-10 h-10 flex-shrink-0">
                          <img
                            src={row.user?.photoUrl || row.selfieUrl || "/placeholder-user.png"}
                            className="w-10 h-10 rounded-full border border-gray-100 object-cover shadow-sm"
                            alt={row.user?.displayName}
                          />
                          <div
                            className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${row.hostType?.toLowerCase() === "video" ? "bg-rose-500" : "bg-blue-500"}`}
                          >
                            {row.hostType?.toLowerCase() === "video" ? (
                              <Video size={10} className="text-white" />
                            ) : (
                              <Mic size={10} className="text-white" />
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col justify-center">
                          <p className="text-sm font-bold text-gray-700 leading-none mb-1">
                            {row.user?.displayName}
                          </p>
                          <p className="text-[10px] font-mono text-gray-400">
                            {row.idNumber}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-slate-700">
                            {row.day || 0}D
                          </span>
                          <span className="text-[9px] font-bold text-slate-300">
                            {row.time || 0}H
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="text-[11px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                          {row.totalReward?.toLocaleString() || 0}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="text-[11px] font-black text-orange-600">
                          {row.receiving?.toLocaleString() || 0}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-[11px] font-black text-emerald-600">
                            +{row.bonus?.toLocaleString() || 0}
                          </span>
                          {row.diamondBonus ? (
                            <span className="text-[8px] font-bold text-slate-300">
                              DB: {row.diamondBonus}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="text-[11px] font-black text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl">
                          {row.finalTotal?.toLocaleString() || 0}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <div className="text-base font-black text-slate-900">
                          ${row.netSalary || 0}
                        </div>
                        <div className="text-[8px] font-bold text-slate-300 uppercase">
                          Payout
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase border ${
                            row.salaryStatus === "completed" || row.salaryStatus === "paid"
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : "bg-amber-50 text-amber-600 border-amber-100"
                          }`}
                        >
                          <div
                            className={`w-1 h-1 rounded-full ${row.salaryStatus === "completed" ? "bg-emerald-600" : "bg-amber-600"}`}
                          />
                          {row.salaryStatus || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading ? Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-56 animate-pulse rounded-2xl bg-slate-100" />) : isError ? <div className="col-span-full py-20 text-center text-xs font-bold uppercase text-rose-500">Failed to load data</div> : reportData.length === 0 ? <div className="col-span-full py-20 text-center text-[10px] font-bold uppercase text-slate-400">No data found for this period</div> : reportData.map((row) => (
              <article key={row.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <img src={row.user?.photoUrl || row.selfieUrl || "/placeholder-user.png"} className="h-10 w-10 rounded-full border border-slate-100 object-cover" alt={row.user?.displayName || "Host"} />
                  <div className="min-w-0"><p className="truncate text-sm font-black text-slate-800">{row.user?.displayName || "N/A"}</p><p className="text-[10px] font-mono text-slate-400">{row.idNumber}</p></div>
                  {row.hostType?.toLowerCase() === "video" ? <Video size={16} className="ml-auto text-rose-500" /> : <Mic size={16} className="ml-auto text-blue-500" />}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-[10px]">
                  <div><p className="font-bold uppercase text-slate-400">Day / Time</p><p className="mt-1 font-black text-slate-700">{row.day || 0}D / {row.time || 0}H</p></div>
                  <div><p className="font-bold uppercase text-slate-400">Reward</p><p className="mt-1 font-black text-blue-600">{row.totalReward?.toLocaleString() || 0}</p></div>
                  <div><p className="font-bold uppercase text-slate-400">Receiving</p><p className="mt-1 font-black text-orange-600">{row.receiving?.toLocaleString() || 0}</p></div>
                  <div><p className="font-bold uppercase text-slate-400">Bonus</p><p className="mt-1 font-black text-emerald-600">+{row.bonus?.toLocaleString() || 0}</p></div>
                </div>
                <div className="mt-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase text-slate-400">Final / Net Salary</span><span className="text-sm font-black text-slate-900">{row.finalTotal?.toLocaleString() || 0} / ${row.netSalary || 0}</span></div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Logic */}

        {meta && meta.totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-100 rounded-xl disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-4 py-2 text-[10px] font-black bg-slate-900 text-white rounded-xl">
              {page} / {meta.totalPages}
            </span>
            <button
              disabled={page === meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-100 rounded-xl disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalarySheetTable;
