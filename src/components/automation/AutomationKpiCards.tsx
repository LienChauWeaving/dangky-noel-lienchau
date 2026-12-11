"use client";

import { CheckCircle2, Clock, Layers, TrendingUp } from "lucide-react";
import {
  AutomationRequest,
  calculateMonthlyHours,
  formatHours,
} from "@/types/automation";

interface AutomationKpiCardsProps {
  records: AutomationRequest[];
}

export function AutomationKpiCards({ records }: AutomationKpiCardsProps) {
  const total = records.length;
  const notStarted = records.filter(
    (r) => r.automation_status === "chua_tu_dong_hoa"
  ).length;
  const inProgress = records.filter(
    (r) => r.automation_status === "dang_trien_khai"
  ).length;
  const completed = records.filter(
    (r) => r.automation_status === "da_tu_dong_hoa"
  ).length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const potentialHours = records.reduce(
    (sum, item) =>
      sum + calculateMonthlyHours(item.frequency, item.minutes_per_run),
    0
  );

  const savedHours = records
    .filter((r) => r.automation_status === "da_tu_dong_hoa")
    .reduce(
      (sum, item) =>
        sum + calculateMonthlyHours(item.frequency, item.minutes_per_run),
      0
    );

  const highPriorityTotal = records.filter((r) => r.priority === "cao").length;
  const highPriorityPending = records.filter(
    (r) => r.priority === "cao" && r.automation_status !== "da_tu_dong_hoa"
  ).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-600 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tổng công việc
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Layers className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2 text-2xl font-bold text-slate-900">{total}</div>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
            Chưa làm: <strong>{notStarted}</strong>
          </span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
            Đang làm: <strong>{inProgress}</strong>
          </span>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
            Xong: <strong>{completed}</strong>
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tỷ lệ hoàn thành
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2 text-2xl font-bold text-emerald-700">
          {completionRate}%
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          {completed} / {total} việc đã tự động hóa
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 border-t-2 border-t-teal-500 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Giờ tiết kiệm / tháng
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Clock className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-teal-700">
            {formatHours(savedHours)}h
          </span>
          <span className="text-sm font-medium text-slate-400">
            / {formatHours(potentialHours)}h tiềm năng
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Đã tiết kiệm thực tế so với tổng tiềm năng
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 border-t-2 border-t-rose-500 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ưu tiên cao
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <TrendingUp className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-2 text-2xl font-bold text-rose-600">
          {highPriorityPending}
          <span className="ml-1.5 text-sm font-medium text-slate-400">
            / {highPriorityTotal} việc
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Số việc ưu tiên cao chưa hoàn thành
        </p>
      </div>
    </div>
  );
}
