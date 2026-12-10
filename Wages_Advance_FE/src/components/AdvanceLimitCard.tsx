
import {
  Wallet,
  Info,
  CheckCircle2,
} from "lucide-react";
import type { AdvanceLimit } from "../types";
import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

interface Props {
  limit: AdvanceLimit | null;
}

export function AdvanceLimitCard({ limit }: Props) {
  const progress = Math.min(
    ((limit?.limit ?? 0) / 500) * 100,
    100
  );

  return (
    <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
      <div className="flex items-center gap-2 text-slate-300">
        <Wallet size={20} />
        <h2 className="text-sm font-medium">
          Available advance
        </h2>
      </div>

      <p className="mt-4 text-4xl font-bold tracking-tight">
        {limit ? formatCurrency(limit.limit) : "—"}
      </p>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700">
        <div
          className="h-full rounded-full bg-emerald-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>Available amount</span>
        <span>$500 maximum</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-700 pt-5">
        <div>
          <p className="text-xs text-slate-400">
            Earned so far
          </p>
          <p className="mt-1 text-lg font-semibold">
            {limit?.earned_so_far !== undefined
              ? formatCurrency(limit.earned_so_far)
              : "—"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">
            Next payday
          </p>
          <p className="mt-1 text-lg font-semibold">
            {formatDate(limit?.next_payday)}
          </p>
        </div>
      </div>

      {limit && (
        <div
          className={`mt-5 flex items-start gap-2 rounded-xl p-3 text-sm ${
            limit.eligible
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-amber-500/15 text-amber-200"
          }`}
        >
          {limit.eligible ? (
            <CheckCircle2
              size={18}
              className="shrink-0"
            />
          ) : (
            <Info size={18} className="shrink-0" />
          )}

          <p>{limit.message}</p>
        </div>
      )}
    </section>
  );
}
