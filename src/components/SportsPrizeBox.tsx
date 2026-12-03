"use client";

import { useState } from "react";
import { Award, ChevronDown, ChevronUp } from "lucide-react";

interface SportsPrizeBoxProps {
  sport: "da_bong" | "cau_long" | "keo_co";
}

const PRIZE_ROWS = [
  {
    sport: "da_bong",
    category: "Bóng đá – tập thể",
    first: "1.500.000",
    second: "1.000.000",
    third: "500.000",
    extra: "3.000.000",
  },
  {
    sport: "da_bong",
    category: "Bóng đá – cá nhân",
    first: "—",
    second: "—",
    third: "—",
    extra: "Thủ môn 500.000; Vua phá lưới 500.000",
  },
  {
    sport: "cau_long",
    category: "Cầu lông – Đơn Nam",
    first: "400.000",
    second: "300.000",
    third: "200.000",
    extra: "900.000",
  },
  {
    sport: "cau_long",
    category: "Cầu lông – Đơn Nữ",
    first: "400.000",
    second: "300.000",
    third: "200.000",
    extra: "900.000",
  },
  {
    sport: "cau_long",
    category: "Cầu lông – Đôi Nam - Nữ",
    first: "600.000",
    second: "400.000",
    third: "200.000",
    extra: "1.200.000",
  },
  {
    sport: "keo_co",
    category: "Kéo co",
    first: "800.000",
    second: "500.000",
    third: "200.000",
    extra: "1.500.000",
  },
] as const;

const SPORT_META: Record<
  "da_bong" | "cau_long" | "keo_co",
  { title: string; total: string; summary: string }
> = {
  da_bong: {
    title: "Giải thưởng Bóng đá",
    total: "4.000.000đ",
    summary:
      "Nhất 1.500.000đ • Nhì 1.000.000đ • Ba 500.000đ • Thủ môn & Vua phá lưới: 500.000đ/giải",
  },
  cau_long: {
    title: "Giải thưởng Cầu lông",
    total: "3.000.000đ",
    summary:
      "Đơn Nam / Đơn Nữ: Nhất 400.000đ • Nhì 300.000đ • Ba 200.000đ | Đôi Nam - Nữ: Nhất 600.000đ • Nhì 400.000đ • Ba 200.000đ",
  },
  keo_co: {
    title: "Giải thưởng Kéo co",
    total: "1.500.000đ",
    summary: "Nhất 800.000đ • Nhì 500.000đ • Ba 200.000đ",
  },
};

export function SportsPrizeBox({ sport }: SportsPrizeBoxProps) {
  const [expanded, setExpanded] = useState(true);
  const meta = SPORT_META[sport];
  const visibleRows = PRIZE_ROWS.filter((row) => row.sport === sport);

  return (
    <div className="overflow-hidden rounded-xl border border-amber-200/80 bg-gradient-to-r from-[#fffbeb] via-white to-[#fdf2f2] text-xs">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#c93b3b]">
            <Award className="h-4 w-4 text-amber-500" />
            <span>{meta.title}</span>
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
            Tổng quỹ môn: {meta.total}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
        )}
      </button>

      <div className="border-t border-amber-100 px-4 py-2 font-medium text-[#165b38] bg-emerald-50/40">
        🏆 {meta.summary}
      </div>

      {expanded && (
        <div className="overflow-x-auto border-t border-amber-100 bg-white">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#167347] text-white">
                <th className="px-3 py-2 font-semibold">Bộ môn / nội dung</th>
                <th className="px-3 py-2 font-semibold">Giải Nhất</th>
                <th className="px-3 py-2 font-semibold">Giải Nhì</th>
                <th className="px-3 py-2 font-semibold">Giải Ba</th>
                <th className="px-3 py-2 font-semibold">Giải phụ / tổng</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr
                  key={row.category}
                  className="border-b border-slate-100 bg-white"
                >
                  <td className="px-3 py-2 font-medium text-slate-800">
                    {row.category}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{row.first}</td>
                  <td className="px-3 py-2 text-slate-700">{row.second}</td>
                  <td className="px-3 py-2 text-slate-700">{row.third}</td>
                  <td className="px-3 py-2 text-slate-700">{row.extra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
