
import { History, ReceiptText } from "lucide-react";
import type { Advance, AdvanceStatus } from "../types";
import {
  formatCurrency,
  formatDate,
  formatStatus,
} from "../utils/formatters";

interface Props {
  advances: Advance[];
}

const statusStyles: Record<AdvanceStatus, string> = {
  REQUESTED: "bg-blue-50 text-blue-700",
  REPAID: "bg-emerald-50 text-emerald-700",
  REPAYMENT_FAILED: "bg-amber-50 text-amber-800",
};

export function AdvanceHistory({ advances }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 p-6">
        <History className="text-emerald-600" />

        <div>
          <h2 className="font-semibold">
            Advance history
          </h2>
          <p className="text-sm text-slate-500">
            View your previous advance activity.
          </p>
        </div>
      </div>

      {advances.length === 0 ? (
        <div className="border-t border-slate-100 p-10 text-center">
          <ReceiptText
            size={32}
            className="mx-auto mb-3 text-slate-300"
          />
          <p className="font-medium">
            No advances yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Your advance activity will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">
                  Amount
                </th>
                <th className="px-6 py-4 font-medium">
                  Requested on
                </th>
                <th className="px-6 py-4 font-medium">
                  Repayment date
                </th>
                <th className="px-6 py-4 font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {advances.map((advance) => (
                <tr key={advance._id}>
                  <td className="px-6 py-4 font-semibold">
                    {formatCurrency(advance.amount)}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {formatDate(advance.created_at)}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {formatDate(advance.repayment_date)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                        statusStyles[advance.status]
                      }`}
                    >
                      {formatStatus(advance.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
