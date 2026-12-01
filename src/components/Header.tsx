"use client";

import Image from "next/image";
import { ClipboardList, Lock, Sparkles, TreePine } from "lucide-react";

interface HeaderProps {
  activeTab: "register" | "list";
  onTabChange: (tab: "register" | "list") => void;
  totalCount: number;
  isAdminAuthenticated: boolean;
}

export function Header({
  activeTab,
  onTabChange,
  totalCount,
  isAdminAuthenticated,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-white p-1 shadow-xs">
            <Image
              src="/logo.jpg"
              alt="Logo Liên Châu - Go With You"
              fill
              className="object-contain p-0.5"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600">
              <TreePine className="h-3.5 w-3.5" />
              <span>Sự kiện Giáng Sinh Công Ty</span>
            </div>
            <h1 className="text-lg font-bold text-[#145937] sm:text-xl">
              Đăng Ký Chuỗi Hoạt Động Noel
            </h1>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-xl bg-emerald-50/80 p-1 border border-emerald-100">
          <button
            type="button"
            onClick={() => onTabChange("register")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "register"
                ? "bg-[#1d7a4c] text-white shadow-sm"
                : "text-slate-600 hover:text-[#1d7a4c]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Đăng ký</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("list")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "list"
                ? "bg-[#1d7a4c] text-white shadow-sm"
                : "text-slate-600 hover:text-[#1d7a4c]"
            }`}
          >
            {isAdminAuthenticated ? (
              <ClipboardList className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>
              {isAdminAuthenticated ? `Danh sách (${totalCount})` : "Danh sách"}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
