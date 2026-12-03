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
    category: "Cầu lông – đôi nam",
    first: "500.000",
    second: "300.000",
    third: "200.000",
    extra: "1.000.000",
  },
  {
    sport: "cau_long",
    category: "Cầu lông – đôi nữ",
    first: "500.000",
    second: "300.000",
    third: "200.000",
    extra: "1.000.000",
  },
  {
    sport: "cau_long",
    category: "Cầu lông – đôi nam–nữ",
    first: "500.000",
    second: "300.000",
    third: "200.000",
    extra: "1.000.000",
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

const SPORT_HIGHLIGHT: Record<"da_bong" | "cau_long" | "keo_co", string> = {
  da_bong:
    "Bóng đá: Nhất 1.500.000đ • Nhì 1.000.000đ • Ba 500.000đ • Thủ môn & Vua phá lưới: 500.000đ/giải",
  cau_long:
    "Cầu lông (Đôi nam / Đôi nữ / Đôi nam–nữ): Nhất 500.000đ • Nhì 300.000đ • Ba 200.000đ",
  keo_co: "Kéo co: Nhất 800.000đ • Nhì 500.000đ • Ba 200.000đ",
};

export function SportsPrizeBox({ sport }: SportsPrizeBoxProps) {
  const [expanded, setExpanded] = useState(true);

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
            <span>Cơ cấu giải thưởng Hội thao</span>
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
            Tổng quỹ: 8.500.000đ
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
        )}
      </button>

      <div className="border-t border-amber-100 px-4 py-2 font-medium text-[#165b38] bg-emerald-50/40">
        🏆 {SPORT_HIGHLIGHT[sport]}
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
              {PRIZE_ROWS.map((row) => {
                const isActive = row.sport === sport;
                return (
                  <tr
                    key={row.category}
                    className={`border-b border-slate-100 ${
                      isActive ? "bg-emerald-50/60 font-semibold" : "bg-white"
                    }`}
                  >
                    <td className="px-3 py-2 text-slate-800">{row.category}</td>
                    <td className="px-3 py-2 text-slate-700">{row.first}</td>
                    <td className="px-3 py-2 text-slate-700">{row.second}</td>
                    <td className="px-3 py-2 text-slate-700">{row.third}</td>
                    <td className="px-3 py-2 text-slate-700">{row.extra}</td>
                  </tr>
                );
              })}
              <tr className="bg-[#eaf4ee] font-bold text-[#145937]">
                <td className="px-3 py-2.5" colSpan={4}>
                  TỔNG QUỸ TIỀN THƯỞNG
                </td>
                <td className="px-3 py-2.5">8.500.000</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
