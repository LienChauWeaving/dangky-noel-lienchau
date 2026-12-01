"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, TreePine } from "lucide-react";

interface HeaderProps {
  mode?: "register" | "admin";
}

export function Header({ mode = "register" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-red-100/80 bg-gradient-to-r from-white/95 via-white/95 to-[#fff5f5]/95 backdrop-blur-md">
      <div className="mx-auto flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-white p-1 shadow-xs transition-transform group-hover:scale-105 sm:h-13 sm:w-13">
            <Image
              src="/logo.jpg"
              alt="Logo Liên Châu - Go With You"
              fill
              className="object-contain p-0.5"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#c93b3b]">
              <TreePine className="h-3.5 w-3.5" />
              <span>Noel Liên Châu 2026</span>
            </div>
            <h1 className="text-base font-bold tracking-tight text-[#165b38] sm:text-lg">
              Đăng Ký Chuỗi Hoạt Động
            </h1>
          </div>
        </Link>

        {mode === "admin" ? (
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#1f7a4c] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quản trị viên</span>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-[#1f7a4c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang đăng ký</span>
            </Link>
          </div>
        ) : (
          <span className="hidden rounded-full border border-red-200/80 bg-[#c93b3b]/10 px-3.5 py-1 text-xs font-semibold text-[#c93b3b] sm:inline-flex">
            🎄 Noel 2026 • Go With You
          </span>
        )}
      </div>
    </header>
  );
}
