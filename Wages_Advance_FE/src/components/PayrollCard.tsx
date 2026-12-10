
import { Building2, CalendarDays } from "lucide-react";
import type { Payroll } from "../types";
import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

interface Props {
  payroll: Payroll | null;
}

export function PayrollCard({ payroll }: Props) {
  const details = payroll
    ? [
        {
          label: "Average pay",
          value: formatCurrency(payroll.average_pay),
        },
        {
          label: "Pay frequency",
          value: `Every ${payroll.frequency_days} days`,
        },
        {
          label: "Last payday",
          value: formatDate(payroll.last_payday),
        },
        {
          label: "Next expected payday",
          value: formatDate(payroll.next_payday),
        },
      ]
    : [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Building2 className="text-emerald-600" />

        <div>
          <h2 className="font-semibold">
            Detected payroll
          </h2>
          <p className="text-sm text-slate-500">
            Your recurring income information
          </p>
        </div>
      </div>

      {!payroll ? (
        <div className="rounded-xl bg-slate-50 p-8 text-center">
          <CalendarDays
            className="mx-auto mb-3 text-slate-400"
            size={32}
          />
          <p className="font-medium">
            No payroll detected
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Upload transactions containing at least
            three regular payroll deposits.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 rounded-xl bg-emerald-50 p-4">
            <p className="text-xs font-medium text-emerald-700">
              Employer
            </p>
            <p className="mt-1 wrap-break-word font-semibold text-emerald-950">
              {payroll.employer}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {details.map((item) => (
              <div key={item.label}>
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 font-semibold">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Based on {payroll.occurrences} recurring
            payroll deposits
          </div>
        </>
      )}
    </section>
  );
}
