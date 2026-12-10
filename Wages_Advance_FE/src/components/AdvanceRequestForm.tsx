
import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  LoaderCircle,
  CalendarDays,
} from "lucide-react";
import type { AdvanceLimit } from "../types";
import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

interface Props {
  limit: AdvanceLimit | null;
  requesting: boolean;
  disabled?: boolean;
  onRequest: (amount: string) => Promise<boolean>;
}

export function AdvanceRequestForm({
  limit,
  requesting,
  disabled,
  onRequest,
}: Props) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const canRequest =
    Boolean(limit?.eligible) &&
    !requesting &&
    !disabled;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!canRequest) return;

    setError("");

    if (
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      setError(
        "Enter a positive amount with at most two decimal places."
      );
      return;
    }

    if (Number(amount) > (limit?.limit ?? 0)) {
      setError("Amount exceeds your available limit.");
      return;
    }

    const success = await onRequest(amount);

    if (success) {
      setAmount("");
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-semibold">
        Request an advance
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Access a portion of your earned wages.
      </p>

      <form onSubmit={handleSubmit} className="mt-5">
        <label
          htmlFor="advance-amount"
          className="text-sm font-medium"
        >
          Advance amount
        </label>

        <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-emerald-500">
          <span className="text-2xl text-slate-400">
            $
          </span>

          <input
            id="advance-amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            disabled={!canRequest}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            className="w-full min-w-0 bg-transparent text-2xl font-semibold outline-none"
          />

          <button
            type="button"
            disabled={!canRequest}
            onClick={() => {
              setAmount(
                (limit?.limit ?? 0).toFixed(2)
              );
              setError("");
            }}
            className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 disabled:opacity-50"
          >
            MAX
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Available: {formatCurrency(limit?.limit ?? 0)}
        </p>

        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="my-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          <CalendarDays size={18} />
          Repayment date:{" "}
          {formatDate(limit?.next_payday)}
        </div>

        <button
          type="submit"
          disabled={!canRequest}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:bg-slate-300"
        >
          {requesting ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <ArrowRight size={18} />
          )}

          {requesting
            ? "Processing request..."
            : "Request advance"}
        </button>

        {!limit?.eligible && limit?.message && (
          <p className="mt-3 text-sm text-slate-500">
            {limit.message}
          </p>
        )}
      </form>
    </section>
  );
}
