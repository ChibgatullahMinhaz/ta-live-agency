import { ArrowUpRight, CircleAlert, Inbox, Loader2, RefreshCw, type LucideIcon } from "lucide-react";

interface StateAction {
  label: string;
  onClick: () => void;
  pending?: boolean;
}

interface StatePanelProps {
  title: string;
  description: string;
  variant?: "empty" | "error";
  icon?: LucideIcon;
  eyebrow?: string;
  action?: StateAction;
  secondaryAction?: StateAction;
  compact?: boolean;
  className?: string;
}

export default function StatePanel({
  title,
  description,
  variant = "empty",
  icon,
  eyebrow,
  action,
  secondaryAction,
  compact = false,
  className = "",
}: StatePanelProps) {
  const isError = variant === "error";
  const Icon = icon ?? (isError ? CircleAlert : Inbox);
  const ActionIcon = isError ? RefreshCw : ArrowUpRight;

  return (
    <section
      role={isError ? "alert" : "status"}
      aria-atomic="true"
      aria-busy={action?.pending || secondaryAction?.pending || false}
      className={`relative isolate overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white text-center shadow-premium ${compact ? "px-5 py-8" : "px-6 py-12 sm:px-10 sm:py-16"} ${className}`}
    >
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b ${isError ? "from-rose-50/80" : "from-indigo-50/70"} to-transparent`} />
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div aria-hidden="true" className={`relative mb-6 flex ${compact ? "h-16 w-16 rounded-2xl" : "h-20 w-20 rounded-3xl"} items-center justify-center border border-white bg-white shadow-[0_8px_30px_-8px_rgba(15,23,42,0.18)] ring-8 ${isError ? "text-rose-500 ring-rose-100/60" : "text-indigo-500 ring-indigo-100/60"}`}>
          <Icon size={compact ? 28 : 34} strokeWidth={1.5} />
          <span className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-[3px] border-white ${isError ? "bg-rose-400" : "bg-indigo-400"}`} />
        </div>
        <span className={`mb-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${isError ? "border-rose-100 bg-rose-50 text-rose-700" : "border-indigo-100 bg-indigo-50 text-indigo-700"}`}>
          {eyebrow ?? (isError ? "Let's try that again" : "A little quiet here")}
        </span>
        <h2 className={`font-bold tracking-tight text-slate-900 ${compact ? "text-lg" : "text-2xl sm:text-[1.75rem]"}`}>{title}</h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
        {(action || secondaryAction) && (
          <div className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
            {action && (
              <button
                type="button"
                onClick={action.onClick}
                disabled={action.pending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-slate-200 transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60"
              >
                {action.pending ? <Loader2 aria-hidden="true" size={16} className="motion-safe:animate-spin" /> : <ActionIcon aria-hidden="true" size={16} />}
                {action.pending ? "Please wait..." : action.label}
              </button>
            )}
            {secondaryAction && (
              <button
                type="button"
                onClick={secondaryAction.onClick}
                disabled={secondaryAction.pending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60"
              >
                {secondaryAction.pending && <Loader2 aria-hidden="true" size={16} className="motion-safe:animate-spin" />}
                {secondaryAction.pending ? "Please wait..." : secondaryAction.label}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
