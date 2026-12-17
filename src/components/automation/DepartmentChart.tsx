"use client";

import { useMemo, useState } from "react";
import { BarChart3, ChevronDown, ChevronUp } from "lucide-react";
import {
  AUTOMATION_DEPARTMENTS,
  AutomationRequest,
} from "@/types/automation";

interface DepartmentChartProps {
  records: AutomationRequest[];
  selectedDepartment: string;
  onSelectDepartment: (department: string) => void;
}

interface DepartmentStat {
  department: string;
  total: number;
  notStarted: number;
  inProgress: number;
  completed: number;
}

export function DepartmentChart({
  records,
  selectedDepartment,
  onSelectDepartment,
}: DepartmentChartProps) {
  const [showZeroDepts, setShowZeroDepts] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const { stats, maxTotal, activeDeptCount, zeroDeptCount } = useMemo(() => {
    const map = new Map<string, DepartmentStat>();

    for (const dept of AUTOMATION_DEPARTMENTS) {
      map.set(dept, {
        department: dept,
        total: 0,
        notStarted: 0,
        inProgress: 0,
        completed: 0,
      });
    }

    for (const item of records) {
      const deptName = item.department?.trim() || "Khác";
      if (!map.has(deptName)) {
        map.set(deptName, {
          department: deptName,
          total: 0,
          notStarted: 0,
          inProgress: 0,
          completed: 0,
        });
      }
      const entry = map.get(deptName)!;
      entry.total += 1;
      if (item.automation_status === "da_tu_dong_hoa") {
        entry.completed += 1;
      } else if (item.automation_status === "dang_trien_khai") {
        entry.inProgress += 1;
      } else {
        entry.notStarted += 1;
      }
    }

    const all = Array.from(map.values()).sort(
      (a, b) => b.total - a.total || a.department.localeCompare(b.department, "vi")
    );

    const active = all.filter((d) => d.total > 0);
    const zero = all.length - active.length;
    const max = active.reduce((m, d) => Math.max(m, d.total), 0);

    return {
      stats: showZeroDepts ? all : active,
      maxTotal: Math.max(max, 1),
      activeDeptCount: active.length,
      zeroDeptCount: zero,
    };
  }, [records, showZeroDepts]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <BarChart3 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Thống kê số lượng đăng ký theo bộ phận
            </h2>
            <p className="text-xs text-slate-500">
              {activeDeptCount} bộ phận đã đăng ký tổng cộng {records.length}{" "}
              công việc · Bấm vào thanh để lọc nhanh theo bộ phận
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Legend */}
          <div className="hidden items-center gap-3 text-xs text-slate-600 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
              Chưa TĐH
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
              Đang triển khai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
              Đã TĐH
            </span>
          </div>

          {zeroDeptCount > 0 && !collapsed && (
            <button
              type="button"
              onClick={() => setShowZeroDepts((v) => !v)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            >
              {showZeroDepts
                ? "Ẩn bộ phận chưa ĐK"
                : `Hiện thêm ${zeroDeptCount} bộ phận (0)`}
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            {collapsed ? (
              <>
                <span>Mở biểu đồ</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <span>Thu gọn</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="mt-4">
          {stats.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              Chưa có dữ liệu đăng ký để hiển thị biểu đồ.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-x-8">
              {stats.map((item) => {
                const isSelected = selectedDepartment === item.department;
                const totalWidthPct = (item.total / maxTotal) * 100;
                const notStartedPct =
                  item.total > 0 ? (item.notStarted / item.total) * 100 : 0;
                const inProgressPct =
                  item.total > 0 ? (item.inProgress / item.total) * 100 : 0;
                const completedPct =
                  item.total > 0 ? (item.completed / item.total) * 100 : 0;

                return (
                  <button
                    key={item.department}
                    type="button"
                    onClick={() =>
                      onSelectDepartment(isSelected ? "" : item.department)
                    }
                    title={`${item.department}: ${item.total} việc (Chưa TĐH: ${item.notStarted}, Đang làm: ${item.inProgress}, Đã TĐH: ${item.completed})`}
                    className={`group flex w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left transition ${
                      isSelected
                        ? "bg-emerald-50 ring-1 ring-emerald-400"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`w-44 shrink-0 truncate text-xs font-medium ${
                        isSelected
                          ? "font-bold text-emerald-800"
                          : "text-slate-700 group-hover:text-slate-900"
                      }`}
                    >
                      {item.department}
                    </span>

                    <div className="flex flex-1 items-center gap-2">
                      {item.total > 0 ? (
                        <div
                          className="flex h-5 overflow-hidden rounded-md shadow-2xs transition-all duration-300"
                          style={{ width: `${Math.max(totalWidthPct, 4)}%` }}
                        >
                          {item.completed > 0 && (
                            <div
                              className="h-full bg-emerald-600"
                              style={{ width: `${completedPct}%` }}
                            />
                          )}
                          {item.inProgress > 0 && (
                            <div
                              className="h-full bg-amber-400"
                              style={{ width: `${inProgressPct}%` }}
                            />
                          )}
                          {item.notStarted > 0 && (
                            <div
                              className="h-full bg-slate-400"
                              style={{ width: `${notStartedPct}%` }}
                            />
                          )}
                        </div>
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-slate-200" />
                      )}

                      <span
                        className={`shrink-0 text-xs font-bold tabular-nums ${
                          item.total === 0
                            ? "text-slate-400"
                            : isSelected
                            ? "text-emerald-700"
                            : "text-slate-800"
                        }`}
                      >
                        {item.total}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
