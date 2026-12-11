"use client";

import { useState } from "react";
import { AlertCircle, Lock, ShieldCheck, X } from "lucide-react";

export const AUTOMATION_ADMIN_STORAGE_KEY = "lien_chau_automation_admin_v1";

const AUTOMATION_ADMIN_ACCOUNTS: {
  username: string;
  password: string;
  label: string;
}[] = [
  {
    username: "ADMINSOHOA",
    password: "SOHOALIENCHAU2026",
    label: "Quản trị Dự án Số hóa",
  },
  {
    username: "ADMIN",
    password: "ADMINNOELLC",
    label: "Quản trị toàn hệ thống",
  },
];

export interface AutomationAdminSession {
  username: string;
  label: string;
}

export function authenticateAutomationAdmin(
  usernameInput: string,
  passwordInput: string
): AutomationAdminSession | null {
  const normalized = usernameInput.trim().toUpperCase();
  const matched = AUTOMATION_ADMIN_ACCOUNTS.find(
    (acc) => acc.username === normalized && acc.password === passwordInput
  );
  if (!matched) return null;
  return { username: matched.username, label: matched.label };
}

interface AutomationAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: AutomationAdminSession) => void;
}

export function AutomationAdminModal({
  isOpen,
  onClose,
  onSuccess,
}: AutomationAdminModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const session = authenticateAutomationAdmin(username, password);
    if (!session) {
      setError("Sai tên đăng nhập hoặc mật khẩu Admin.");
      return;
    }
    setUsername("");
    setPassword("");
    onSuccess(session);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-emerald-200/80 border-t-4 border-t-emerald-600 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-emerald-50/60 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Đăng nhập Quản trị (Admin)
              </h2>
              <p className="text-xs text-slate-500">
                Dành cho Ban dự án để sửa, xóa và duyệt công việc
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-100 hover:text-emerald-700"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tên đăng nhập
            </label>
            <input
              type="text"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tài khoản Admin"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Đăng nhập
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
