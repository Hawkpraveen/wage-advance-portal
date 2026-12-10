
import { UserRound } from "lucide-react";
import type { User } from "../types";

interface Props {
  users: User[];
  selectedUserId: string;
  onChange: (userId: string) => void;
  disabled?: boolean;
}

export function UserSelector({
  users,
  selectedUserId,
  onChange,
  disabled,
}: Props) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
      <UserRound size={18} className="text-slate-500" />

      <select
        aria-label="Select user"
        value={selectedUserId}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="bg-transparent text-sm font-medium text-slate-700 outline-none"
      >
        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name}
          </option>
        ))}
      </select>
    </div>
  );
}
