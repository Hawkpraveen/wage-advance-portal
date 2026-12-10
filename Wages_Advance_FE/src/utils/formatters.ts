
import type { AdvanceStatus } from "../types";

export const formatCurrency = (
  amount: number
): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (
  date?: string | null
): string => {
  if (!date) return "—";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(value);
};

export const formatStatus = (
  status: AdvanceStatus
): string => {
  const labels: Record<AdvanceStatus, string> = {
    REQUESTED: "In progress",
    REPAID: "Repaid",
    REPAYMENT_FAILED: "Repayment unsuccessful",
  };

  return labels[status];
};
