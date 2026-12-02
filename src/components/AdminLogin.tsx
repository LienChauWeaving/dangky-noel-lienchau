"use client";

import { useState } from "react";
import { AdminSession, authenticateAdmin } from "@/lib/adminAuth";
import { AlertCircle, Lock, LogIn } from "lucide-react";

interface AdminLoginProps {
  onSuccess: (session: AdminSession) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const session = authenticateAdmin(username, password);
    if (session) {
      onSuccess(session);
      return;
    }

    setError("Tài khoản hoặc mật khẩu không chính xác.");
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#1d7a4c]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          Đăng nhập quản trị viên
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Nhập tài khoản quản trị tổng hoặc tài khoản phụ trách từng hạng mục.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Tài khoản
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nhập tài khoản"
            autoComplete="username"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Mật khẩu
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
            required
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d7a4c] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#145937] cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>Đăng nhập</span>
        </button>
      </form>
    </div>
  );
}
