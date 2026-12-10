
import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useDashboard } from "../hooks/useDashboard";

import { Header } from "../components/Header";
import { CSVUpload } from "../components/CSVUpload";
import { PayrollCard } from "../components/PayrollCard";
import { AdvanceLimitCard } from "../components/AdvanceLimitCard";
import { AdvanceRequestForm } from "../components/AdvanceRequestForm";
import { AdvanceHistory } from "../components/AdvanceHistory";
import { BankSimulator } from "../components/BankSimulator";

export function Dashboard() {
  const {
    users,
    selectedUser,
    selectedUserId,
    setSelectedUserId,
    payroll,
    limit,
    history,
    importSummary,
    initialLoading,
    loading,
    uploading,
    requesting,
    repaying,
    busy,
    error,
    handleUpload,
    handleRequestAdvance,
    handleRepayment,
    refreshDashboard,
  } = useDashboard();

  if (initialLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <LoaderCircle
          size={36}
          className="animate-spin text-emerald-600"
        />
        <p className="text-sm text-slate-500">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        users={users}
        selectedUserId={selectedUserId}
        onUserChange={setSelectedUserId}
        disabled={busy}
      />

      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-600">
              Overview
            </p>

            <h2 className="mt-1 text-3xl font-bold tracking-tight">
              Welcome, {selectedUser?.name ?? "there"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your earned wages and advances.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {selectedUser && (
              <span
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${
                  selectedUser.subscription_active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {selectedUser.subscription_active && (
                  <CheckCircle2 size={15} />
                )}

                {selectedUser.subscription_active
                  ? "Subscription active"
                  : "Subscription inactive"}
              </span>
            )}

            <button
              aria-label="Refresh dashboard"
              disabled={loading || busy || !selectedUserId}
              onClick={() =>
                void refreshDashboard(selectedUserId)
              }
              className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {loading && (
          <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
            Updating dashboard...
          </div>
        )}

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <AdvanceLimitCard limit={limit} />

          <PayrollCard payroll={payroll} />

          <CSVUpload
            key={`upload-${selectedUserId}`}
            onUpload={handleUpload}
            summary={importSummary}
            uploading={uploading}
            disabled={busy || loading || !selectedUserId}
          />

          <AdvanceRequestForm
            key={`request-${selectedUserId}`}
            limit={limit}
            onRequest={handleRequestAdvance}
            requesting={requesting}
            disabled={busy || loading}
          />

          <div className="lg:col-span-2">
            <AdvanceHistory
              advances={history?.history ?? []}
            />
          </div>

          <div className="lg:col-span-2">
            <BankSimulator
              advance={
                history?.outstanding_advance ?? null
              }
              repaying={repaying}
              onRepayment={handleRepayment}
              disabled={busy || loading}
            />
          </div>
        </div>

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Wage Advance Portal · Demonstration environment
        </footer>
      </main>
    </div>
  );
}
