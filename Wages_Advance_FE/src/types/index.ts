
export interface User {
  _id: string;
  name: string;
  subscription_active: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  reason_code?: string;
  data: T;
}

export interface ImportError {
  row: number;
  reason: string;
}

export interface ImportSummary {
  total_rows: number;
  imported: number;
  skipped: number;
  duplicates: number;
  errors: ImportError[];
}

export interface Payroll {
  employer: string;
  frequency: "WEEKLY" | "BIWEEKLY";
  frequency_days: number;
  average_pay: number;
  last_payday: string;
  next_payday: string;
  occurrences: number;
}

export interface PayrollResponse
  extends ApiResponse<Payroll | null> {
  payroll_detected: boolean;
}

export interface AdvanceLimit {
  eligible: boolean;
  limit: number;
  limit_cents: number;
  earned_so_far?: number;
  average_pay?: number;
  frequency_days?: number;
  days_since_last_payday?: number;
  capped_days?: number;
  last_payday?: string;
  next_payday?: string;
  reason_code: string | null;
  message: string;
}

export type AdvanceStatus =
  | "REQUESTED"
  | "REPAID"
  | "REPAYMENT_FAILED";

export interface Advance {
  _id: string;
  user_id: string;
  amount: number;
  status: AdvanceStatus;
  repayment_date: string;
  created_at: string;
}

export interface AdvanceHistory {
  total: number;
  outstanding_advance: Advance | null;
  history: Advance[];
}

export type RepaymentResult = "SUCCESS" | "FAILED";

export interface RepaymentResponse
  extends ApiResponse<Advance> {
  status_changed: boolean;
}

export interface ApiError {
  success: false;
  message: string;
  reason_code?: string;
  available_limit?: number;
}
