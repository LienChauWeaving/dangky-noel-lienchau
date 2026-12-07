"use client";

import {
  ACTIVITY_LABELS,
  MATCH_STATUS_LABELS,
  MatchSchedule,
} from "@/types/registration";
import { Calendar, Trophy } from "lucide-react";

interface PublicScheduleSectionProps {
  sport: "da_bong" | "cau_long" | "keo_co";
  schedules: MatchSchedule[];
}

export function PublicScheduleSection({
  sport,
  schedules,
}: PublicScheduleSectionProps) {
  if (schedules.length === 0) return null;

  return (
    <div className="space-y-3 border-t border-slate-100 pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#c93b3b]" />
          <h3 className="text-sm font-bold text-slate-900">
            Lịch thi đấu & Kết quả — {ACTIVITY_LABELS[sport]}
          </h3>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#165b38]">
          {schedules.length} trận đấu
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {schedules.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-emerald-100 bg-[#f9fcfa] p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-[#165b38]">
                  {m.round_name}
                </span>
                {m.sub_category && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-slate-700 border border-slate-200">
                    {m.sub_category}
                  </span>
                )}
                {m.match_time && (
                  <span className="font-medium text-slate-600">
                    🕒 {m.match_time}
                  </span>
                )}
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  m.status === "da_ket_thuc"
                    ? "bg-slate-200 text-slate-700"
                    : m.status === "dang_dau"
                      ? "bg-red-100 text-[#c93b3b]"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {MATCH_STATUS_LABELS[m.status]}
              </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 sm:grid-cols-[1fr_auto_1fr]">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {m.team_a_name}
                </div>
                {m.team_a_members && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {m.team_a_members}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center gap-2 px-2">
                <span className="min-w-[2.25rem] rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-1 text-center text-base font-extrabold text-[#165b38]">
                  {m.score_a ?? "-"}
                </span>
                <span className="text-xs font-bold text-slate-400">VS</span>
                <span className="min-w-[2.25rem] rounded-lg border border-red-200 bg-red-50/60 px-2.5 py-1 text-center text-base font-extrabold text-[#c93b3b]">
                  {m.score_b ?? "-"}
                </span>
              </div>

              <div className="sm:text-right">
                <div className="text-sm font-bold text-slate-900">
                  {m.team_b_name}
                </div>
                {m.team_b_members && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {m.team_b_members}
                  </p>
                )}
              </div>
            </div>

            {(m.winner || m.note) && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                {m.winner && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#165b38]">
                    <Trophy className="h-3.5 w-3.5 text-amber-500" />
                    Đội thắng: {m.winner}
                  </span>
                )}
                {m.note && <span>📝 {m.note}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
