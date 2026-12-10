
import { useRef } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import type { ImportSummary } from "../types";

interface Props {
  onUpload: (file: File) => Promise<void>;
  summary: ImportSummary | null;
  uploading: boolean;
  disabled?: boolean;
}

export function CSVUpload({
  onUpload,
  summary,
  uploading,
  disabled,
}: Props) {
  const fileInput = useRef<HTMLInputElement>(null);

  const processFile = async (file?: File) => {
    if (!file || disabled || uploading) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please select a CSV file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must not exceed 5 MB.");
      return;
    }

    await onUpload(file);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <FileSpreadsheet className="text-emerald-600" />

        <div>
          <h2 className="font-semibold text-slate-900">
            Bank transactions
          </h2>
          <p className="text-sm text-slate-500">
            Upload transactions to identify your payroll.
          </p>
        </div>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) =>
          void processFile(e.target.files?.[0])
        }
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => fileInput.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void processFile(e.dataTransfer.files[0]);
        }}
        className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-9 transition hover:border-emerald-500 hover:bg-emerald-50 disabled:opacity-50"
      >
        {uploading ? (
          <LoaderCircle
            size={32}
            className="animate-spin text-emerald-600"
          />
        ) : (
          <UploadCloud
            size={32}
            className="text-slate-400"
          />
        )}

        <span className="mt-3 text-sm font-semibold">
          {uploading
            ? "Processing transactions..."
            : "Click to upload or drag and drop"}
        </span>

        <span className="mt-1 text-xs text-slate-500">
          CSV file · Maximum 5 MB
        </span>
      </button>

      <p className="mt-3 text-xs text-slate-500">
        Required columns: date, description, amount
      </p>

      {summary && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 font-medium text-emerald-800">
            <CheckCircle2 size={18} />
            Import completed
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["Imported", summary.imported],
              ["Skipped", summary.skipped],
              ["Duplicates", summary.duplicates],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg bg-white p-3"
              >
                <p className="text-xl font-bold">
                  {value}
                </p>
                <p className="text-xs text-slate-500">
                  {label}
                </p>
              </div>
            ))}
          </div>

          {summary.errors.length > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              {summary.errors.map((error, index) => (
                <p key={index}>
                  Row {error.row}: {error.reason}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
