"use client";

import { useState } from "react";
import {
  ACTIVITY_LABELS,
  ActivitySetting,
  ActivityType,
} from "@/types/registration";
import { getSupabaseClient } from "@/lib/supabase";
import { Lock, Unlock } from "lucide-react";

interface AdminLockPanelProps {
  settings: ActivitySetting[];
  adminUsername: string;
  onUpdated: () => Promise<void> | void;
}

const ALL_ACTIVITIES: ActivityType[] = [
  "da_bong",
  "cau_long",
  "keo_co",
  "creative_lab",
  "ngoi_sao_bi_an",
  "vu_dieu_giang_sinh",
];

export function AdminLockPanel({
  settings,
  adminUsername,
  onUpdated,
}: AdminLockPanelProps) {
  const [savingActivity, setSavingActivity] = useState<ActivityType | null>(
    null
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getSetting = (activity: ActivityType) =>
    settings.find((s) => s.activity_type === activity);

  const handleToggleLock = async (
    activity: ActivityType,
    nextLocked: boolean
  ) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSavingActivity(activity);
    setErrorMsg(null);
    try {
      const currentSetting = getSetting(activity);
      const noteValue =
        notes[activity] !== undefined
          ? notes[activity].trim()
          : (currentSetting?.lock_note ?? "");

      const { error } = await supabase.from("activity_settings").upsert(
        {
          activity_type: activity,
          is_locked: nextLocked,
          lock_note: noteValue || null,
          updated_by: adminUsername,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "activity_type" }
      );

      if (error) throw error;
      await onUpdated();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái khoá. Hãy kiểm tra đã chạy SQL migration chưa."
      );
    } finally {
      setSavingActivity(null);
    }
  };

  return (
    <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Quản lý khoá cổng đăng ký (Chỉ Admin tổng)
          </h3>
          <p className="text-xs text-slate-500">
            Khi khoá một hạng mục, trang đăng ký công khai sẽ tự động đóng form
            và hiển thị lịch thi đấu/kết quả (nếu có).
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {ALL_ACTIVITIES.map((act) => {
          const setting = getSetting(act);
          const isLocked = setting?.is_locked ?? false;
          const isSaving = savingActivity === act;
          const noteValue =
            notes[act] !== undefined ? notes[act] : (setting?.lock_note ?? "");

          return (
            <div
              key={act}
              className={`rounded-xl border p-4 space-y-3 transition ${
                isLocked
                  ? "border-red-200 bg-red-50/40"
                  : "border-emerald-100 bg-[#f6fbf8]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {ACTIVITY_LABELS[act]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isLocked
                        ? "bg-red-100 text-[#c93b3b]"
                        : "bg-emerald-100 text-[#165b38]"
                    }`}
                  >
                    {isLocked ? "🔒 Đang khoá" : "🔓 Đang mở"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleToggleLock(act, !isLocked)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-60 ${
                    isLocked
                      ? "bg-[#1f7a4c] hover:bg-[#165b38]"
                      : "bg-[#c93b3b] hover:bg-red-700"
                  }`}
                >
                  {isLocked ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" />
                      <span>{isSaving ? "Đang lưu..." : "Mở khoá"}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>{isSaving ? "Đang lưu..." : "Khoá đăng ký"}</span>
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                value={noteValue}
                onChange={(e) =>
                  setNotes((prev) => ({ ...prev, [act]: e.target.value }))
                }
                placeholder="Thông báo khi khoá (tuỳ chọn, vd: Đã chốt danh sách lúc 17h 07/12)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#1f7a4c]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
