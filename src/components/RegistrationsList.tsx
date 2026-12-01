"use client";

import { useMemo, useState } from "react";
import {
  ACTIVITY_LABELS,
  ActivityType,
  BADMINTON_LABELS,
  RegistrationRecord,
} from "@/types/registration";
import { getSupabaseClient } from "@/lib/supabase";
import { Download, RefreshCw, Search, Trash2, Users } from "lucide-react";

interface RegistrationsListProps {
  registrations: RegistrationRecord[];
  loading: boolean;
  onRefresh: () => Promise<void> | void;
}

type FilterType = "all" | ActivityType;

export function RegistrationsList({
  registrations,
  loading,
  onRefresh,
}: RegistrationsListProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<FilterType, number> = {
      all: registrations.length,
      da_bong: 0,
      cau_long: 0,
      keo_co: 0,
      creative_lab: 0,
      ngoi_sao_bi_an: 0,
    };
    for (const r of registrations) {
      map[r.activity_type] = (map[r.activity_type] ?? 0) + 1;
    }
    return map;
  }, [registrations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      if (filter !== "all" && r.activity_type !== filter) return false;
      if (!q) return true;
      const inTeam = r.team_name.toLowerCase().includes(q);
      const inDept = r.department.toLowerCase().includes(q);
      const inCaptain = (r.captain_name ?? "").toLowerCase().includes(q);
      const inMembers = (r.members ?? []).some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.employee_id ?? "").toLowerCase().includes(q)
      );
      return inTeam || inDept || inCaptain || inMembers;
    });
  }, [registrations, filter, search]);

  const handleDelete = async (id: string, teamName: string) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xoá đăng ký của đội "${teamName}"?`
    );
    if (!confirmed) return;

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setDeletingId(id);
    try {
      const { error } = await supabase
        .from("registrations")
        .delete()
        .eq("id", id);
      if (error) throw error;
      await onRefresh();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Không thể xoá đăng ký này."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Hạng mục",
      "Phân loại / Tài năng",
      "Tên đội / Thí sinh",
      "Bộ phận",
      "Đội trưởng",
      "Thành viên",
      "Sản phẩm Creative Lab / Chi tiết Ngôi sao bí ẩn",
      "Ngày đăng ký",
    ];

    const escapeCsv = (val: string) =>
      `"${val.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

    const rows = filtered.map((r) => {
      const activity = ACTIVITY_LABELS[r.activity_type];
      const sub = r.sub_category
        ? BADMINTON_LABELS[r.sub_category]
        : r.details?.talent_type ?? "";
      const membersStr = (r.members ?? [])
        .map((m) => {
          const base = m.employee_id ? `${m.employee_id} - ${m.name}` : m.name;
          const extras: string[] = [];
          if (m.gender) extras.push(m.gender === "nam" ? "Nam" : "Nữ");
          if (m.role)
            extras.push(m.role === "chinh_thuc" ? "Chính thức" : "Dự bị");
          if (m.weight) extras.push(`${m.weight}kg`);
          return extras.length > 0 ? `${base} (${extras.join(", ")})` : base;
        })
        .join("; ");
      const productsStr =
        r.activity_type === "ngoi_sao_bi_an" && r.details
          ? `Ca làm: ${r.details.shift} | Mô tả: ${r.details.description}${
              r.details.supporters ? ` | Hỗ trợ: ${r.details.supporters}` : ""
            }`
          : (r.products ?? [])
              .map((p, idx) => `${idx + 1}. ${p.name}: ${p.meaning}`)
              .join(" | ");
      const dateStr = new Date(r.created_at).toLocaleString("vi-VN");

      return [
        activity,
        sub,
        r.team_name,
        r.department,
        r.captain_name ?? "",
        membersStr,
        productsStr,
        dateStr,
      ]
        .map(escapeCsv)
        .join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `danh-sach-dang-ky-noel-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Thanh công cụ lọc & tìm kiếm */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "Tất cả" },
              { id: "da_bong", label: "Đá bóng" },
              { id: "cau_long", label: "Cầu lông" },
              { id: "keo_co", label: "Kéo co" },
              { id: "creative_lab", label: "Creative Lab" },
              { id: "ngoi_sao_bi_an", label: "Ngôi sao bí ẩn" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-[#1d7a4c] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-[#1d7a4c]"
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên đội, bộ phận hoặc thành viên..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Làm mới</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-[#1d7a4c] hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Xuất Excel (CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Danh sách kết quả */}
      {loading && registrations.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Đang tải danh sách đăng ký...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Chưa có đội nào đăng ký phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#1d7a4c]/10 px-2.5 py-0.5 text-xs font-bold text-[#1d7a4c]">
                      {ACTIVITY_LABELS[item.activity_type]}
                    </span>
                    {item.sub_category && (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                        {BADMINTON_LABELS[item.sub_category]}
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      Bộ phận: {item.department}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.team_name}
                  </h3>
                  {item.captain_name && (
                    <p className="text-xs text-slate-600">
                      Đội trưởng:{" "}
                      <span className="font-semibold text-slate-800">
                        {item.captain_name}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">
                    {new Date(item.created_at).toLocaleString("vi-VN")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.team_name)}
                    disabled={deletingId === item.id}
                    title="Xoá đăng ký"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Thành viên */}
              <div className="mt-3.5 border-t border-slate-100 pt-3">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#1d7a4c]" />
                    <span>Thành viên ({item.members?.length ?? 0})</span>
                  </div>
                  {item.activity_type === "keo_co" && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#165b38]">
                      Tổng cân chính thức:{" "}
                      {(item.members ?? [])
                        .filter((m) => m.role !== "du_bi")
                        .reduce((sum, m) => sum + (m.weight ?? 0), 0)}{" "}
                      / 520 kg
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(item.members ?? []).map((m, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {m.employee_id && (
                        <span className="mr-1 font-semibold text-slate-900">
                          [{m.employee_id}]
                        </span>
                      )}
                      {m.name}
                      {m.gender && (
                        <span className="ml-1 text-slate-500">
                          • {m.gender === "nam" ? "Nam" : "Nữ"}
                        </span>
                      )}
                      {m.role && (
                        <span className="ml-1 text-slate-500">
                          • {m.role === "chinh_thuc" ? "Chính thức" : "Dự bị"}
                        </span>
                      )}
                      {m.weight ? (
                        <span className="ml-1 font-semibold text-[#1d7a4c]">
                          ({m.weight} kg)
                        </span>
                      ) : null}
                    </span>
                  ))}
                </div>
              </div>

              {/* Chi tiết Ngôi sao bí ẩn */}
              {item.activity_type === "ngoi_sao_bi_an" && item.details && (
                <div className="mt-3.5 border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-700">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                      Ca làm: {item.details.shift}
                    </span>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-[#c93b3b]">
                      Tài năng: {item.details.talent_type}
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-600">
                    <strong>Mô tả tiết mục:</strong> {item.details.description}
                  </p>
                  {item.details.supporters && (
                    <p className="text-slate-600">
                      <strong>Người hỗ trợ:</strong> {item.details.supporters}
                    </p>
                  )}
                </div>
              )}

              {/* Sản phẩm Creative Lab */}
              {item.products && item.products.length > 0 && (
                <div className="mt-3.5 border-t border-slate-100 pt-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-600">
                    03 Sản phẩm Creative Lab:
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {item.products.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-2.5 text-xs"
                      >
                        <div className="font-bold text-[#145937]">
                          {idx + 1}. {p.name}
                        </div>
                        <p className="mt-1 text-slate-600">{p.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
