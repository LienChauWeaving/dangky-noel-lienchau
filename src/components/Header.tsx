"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, TreePine } from "lucide-react";

interface HeaderProps {
  mode?: "register" | "admin";
}

export function Header({ mode = "register" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3.5">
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
        </Link>

        {mode === "admin" && (
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#1d7a4c] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quản trị viên</span>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-[#1d7a4c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang đăng ký</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
