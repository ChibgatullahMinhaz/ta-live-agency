import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Coins, History } from "lucide-react";
import { useAuth } from "../provider/useAuth";
import TopupHistory from "../Component/TopupHistory";
import ReceivedHistory from "../Component/ReceivedHistory";

type HistoryTab = "topup" | "received";

const tabs: { id: HistoryTab; label: string; description: string; icon: typeof ArrowUpRight }[] = [
  { id: "topup", label: "Top-ups", description: "Coins sent to users", icon: ArrowUpRight },
  { id: "received", label: "Received", description: "Coins added to your agency", icon: ArrowDownLeft },
];

export default function CoinHistory() {
  const [activeTab, setActiveTab] = useState<HistoryTab>("topup");
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-8 text-white shadow-xl shadow-slate-200/50 sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">
              <Coins size={16} aria-hidden="true" /> Agency wallet
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Coin history</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
              A clearer view of every coin movement. Track your top-ups and incoming transfers in one place.
            </p>
          </div>
          <div aria-hidden="true" className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 sm:flex">
            <History size={28} strokeWidth={1.5} className="text-indigo-200" />
          </div>
        </div>
        <div className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
          <span className="shrink-0 text-slate-400">Agency ID</span>
          <span className="break-all font-mono text-white">{user?.agencyId || "Unavailable"}</span>
        </div>
      </header>

      <div role="group" aria-label="Transaction category" className="grid gap-2 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1.5 sm:max-w-xl sm:grid-cols-2">
        {tabs.map(({ id, label, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={activeTab === id}
            aria-controls="coin-history-content"
            onClick={() => setActiveTab(id)}
            className={`flex min-h-16 items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${activeTab === id ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70" : "text-slate-500 hover:bg-white/60 hover:text-slate-800"}`}
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${id === "received" ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}><Icon size={20} aria-hidden="true" /></span>
            <span><span className="block text-sm font-bold">{label}</span><span className="mt-0.5 block text-xs text-slate-500">{description}</span></span>
          </button>
        ))}
      </div>

      <section id="coin-history-content" aria-label={activeTab === "topup" ? "Top-up history" : "Received history"}>
        {activeTab === "topup" ? <TopupHistory /> : <ReceivedHistory agencyId={user?.agencyId} />}
      </section>
    </div>
  );
}
