"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, TreePine } from "lucide-react";

interface HeaderProps {
  mode?: "register" | "admin";
}

export function Header({ mode = "register" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-400/20 bg-[#0b3320]/90 text-white backdrop-blur-md shadow-lg shadow-emerald-950/20">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 pb-3.5 pt-5">
        <Link href="/" className="group flex items-center gap-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-white p-1 shadow-md shadow-emerald-950/40 transition-transform group-hover:scale-105">
            <Image
              src="/logo.jpg"
              alt="Logo Liên Châu - Go With You"
              fill
              className="object-contain p-0.5"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300">
              <TreePine className="h-3.5 w-3.5 text-red-400" />
              <span>Merry Christmas • Liên Châu</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Đăng Ký Chuỗi Hoạt Động Noel
            </h1>
          </div>
        </Link>

        {mode === "admin" ? (
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              <span>Quản trị viên</span>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang đăng ký</span>
            </Link>
          </div>
        ) : (
          <div className="hidden items-center gap-1.5 rounded-full border border-amber-300/40 bg-gradient-to-r from-red-600/80 to-amber-500/80 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span>Go With You 2026</span>
          </div>
        )}
      </div>
    </header>
  );
}
