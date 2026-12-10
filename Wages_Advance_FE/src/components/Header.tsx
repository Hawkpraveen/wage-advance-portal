
import { Wallet, ShieldCheck } from "lucide-react";
import { UserSelector } from "./UserSelector";
import type { User } from "../types";

interface Props {
  users: User[];
  selectedUserId: string;
  onUserChange: (userId: string) => void;
  disabled?: boolean;
}

export function Header({
  users,
  selectedUserId,
  onUserChange,
  disabled,
}: Props) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-3 text-white">
            <Wallet size={24} />
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Wage Advance
            </h1>
            <p className="text-xs text-slate-500">
              Access your earned wages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            <ShieldCheck size={16} />
            Earned wage access
          </span>

          <UserSelector
            users={users}
            selectedUserId={selectedUserId}
            onChange={onUserChange}
            disabled={disabled}
          />
        </div>
      </div>
    </header>
  );
}
