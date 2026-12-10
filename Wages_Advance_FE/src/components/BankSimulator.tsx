
import {
  Landmark,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
} from "lucide-react";
import type {
  Advance,
  RepaymentResult,
} from "../types";
import {
  formatCurrency,
  formatDate,
  formatStatus,
} from "../utils/formatters";

interface Props {
  advance: Advance | null;
  repaying: boolean;
  disabled?: boolean;
  onRepayment: (
    result: RepaymentResult
  ) => Promise<void>;
}

export function BankSimulator({
  advance,
  repaying,
  disabled,
  onRepayment,
}: Props) {
  const isDisabled =
    disabled || repaying || !advance;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <Landmark className="text-emerald-600" />

        <div>
          <h2 className="font-semibold">
            Bank simulator
          </h2>
          <p className="text-sm text-slate-500">
            Test simulated bank responses.
          </p>
        </div>
      </div>

      {advance ? (
        <div className="my-5 rounded-xl bg-slate-50 p-4">
          <p className="text-xs text-slate-500">
            Current advance
          </p>

          <p className="mt-1 text-2xl font-bold">
            {formatCurrency(advance.amount)}
          </p>

          <p className="mt-2 text-sm text-slate-600">
            Repayment date:{" "}
            {formatDate(advance.repayment_date)}
          </p>

          <p className="mt-1 text-sm text-slate-600">
            Status: {formatStatus(advance.status)}
          </p>

          {advance.status === "REPAYMENT_FAILED" && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              Your amount remains unchanged.
              Select Repayment Success to resolve
              this advance.
            </p>
          )}
        </div>
      ) : (
        <div className="my-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
          No outstanding advance to process.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          disabled={isDisabled}
          onClick={() => void onRepayment("SUCCESS")}
          className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
        >
          <CheckCircle2 size={18} />
          Repayment Success
        </button>

        <button
          disabled={isDisabled}
          onClick={() => void onRepayment("FAILED")}
          className="flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-40"
        >
          <CircleAlert size={18} />
          Repayment Failed
        </button>
      </div>

      {repaying && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
          <LoaderCircle
            size={16}
            className="animate-spin"
          />
          Processing bank response...
        </div>
      )}
    </section>
  );
}
