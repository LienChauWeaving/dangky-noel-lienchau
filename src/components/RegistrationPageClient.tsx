"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { FestiveBackground } from "@/components/FestiveBackground";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  ActivitySetting,
  ActivityType,
  MatchSchedule,
  RegistrationRecord,
  isChristmasDanceDetails,
} from "@/types/registration";
import { AlertTriangle, Sparkles } from "lucide-react";

const ACTIVITY_PATHS: Record<ActivityType, string> = {
  da_bong: "/da-bong",
  cau_long: "/cau-long",
  keo_co: "/keo-co",
  creative_lab: "/creative-lab",
  ngoi_sao_bi_an: "/ngoi-sao-bi-an",
  vu_dieu_giang_sinh: "/vu-dieu-giang-sinh",
};

interface RegistrationPageClientProps {
  initialActivity?: ActivityType;
}

export function RegistrationPageClient({
  initialActivity = "da_bong",
}: RegistrationPageClientProps) {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [activitySettings, setActivitySettings] = useState<ActivitySetting[]>(
    []
  );
  const [matchSchedules, setMatchSchedules] = useState<MatchSchedule[]>([]);

  const fetchPublicData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const [regRes, settingsRes, schedRes] = await Promise.all([
        supabase
          .from("registrations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("activity_settings").select("*"),
        supabase
          .from("match_schedules")
          .select("*")
          .order("created_at", { ascending: true }),
      ]);

      if (!regRes.error && regRes.data) {
        setRegistrations(regRes.data as RegistrationRecord[]);
      }
      if (!settingsRes.error && settingsRes.data) {
        setActivitySettings(settingsRes.data as ActivitySetting[]);
      }
      if (!schedRes.error && schedRes.data) {
        setMatchSchedules(schedRes.data as MatchSchedule[]);
      }
    } catch {
      // Ignore background prefetch errors on public form
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  const handleActivityChange = (activity: ActivityType) => {
    const targetPath = ACTIVITY_PATHS[activity];
    if (
      typeof window !== "undefined" &&
      window.location.pathname !== targetPath
    ) {
      window.history.replaceState(null, "", targetPath);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FestiveBackground />
      <Header mode="register" />

      <main className="relative z-20 mx-auto w-full flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-10 space-y-5">
        {/* Hero Noel nhẹ nhàng, tinh tế với sắc đỏ Noel & xanh công ty */}
        <section className="relative overflow-hidden rounded-2xl border border-red-100/90 bg-gradient-to-br from-[#eef8f2] via-[#fffafa] to-[#fbe9e9] p-5 shadow-xs sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-3 hidden items-center gap-3 text-2xl sm:flex"
          >
            <span className="twinkle-star text-amber-400">✦</span>
            <span className="text-3xl">🎄</span>
            <span
              className="twinkle-star text-red-400"
              style={{ animationDelay: "1.1s" }}
            >
              ✦
            </span>
          </div>

          <div className="space-y-2 pr-0 sm:pr-28">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-red-200/80 bg-red-50/90 px-3 py-1 text-xs font-semibold text-[#c93b3b]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Merry Christmas • Sự kiện Giáng Sinh Công Ty</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[#165b38] sm:text-2xl">
              Cổng Đăng Ký Chuỗi Hoạt Động Noel
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Chọn hạng mục{" "}
              <span className="font-semibold text-[#1f7a4c]">Hội thao</span>,{" "}
              <span className="font-semibold text-[#c93b3b]">Creative Lab</span>
              ,{" "}
              <span className="font-semibold text-[#1f7a4c]">
                Ngôi sao bí ẩn
              </span>{" "}
              hoặc{" "}
              <span className="font-semibold text-[#c93b3b]">
                Vũ điệu Giáng Sinh
              </span>{" "}
              bên dưới để đăng ký tham gia mùa lễ hội!
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 font-semibold text-[#165b38] shadow-2xs">
                🔥 Đã có{" "}
                <strong className="text-[#c93b3b]">
                  {registrations.length}
                </strong>{" "}
                đội/thí sinh &{" "}
                <strong className="text-[#1f7a4c]">
                  {registrations.reduce(
                    (sum, r) =>
                      sum +
                      (isChristmasDanceDetails(r.details)
                        ? r.details.member_count
                        : (r.members?.length ?? 0)),
                    0
                  )}
                </strong>{" "}
                thành viên tham gia
              </span>
            </div>
          </div>
        </section>

        {!isSupabaseConfigured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 shadow-xs">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <p className="font-bold">Chưa kết nối Supabase</p>
              <p className="text-xs leading-relaxed">
                Hãy tạo file <code>.env.local</code> (hoặc cấu hình Environment
                Variables trên Vercel) với{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
              </p>
            </div>
          </div>
        )}

        <RegistrationForm
          existingRegistrations={registrations}
          activitySettings={activitySettings}
          matchSchedules={matchSchedules}
          onRegistered={fetchPublicData}
          initialActivity={initialActivity}
          onActivityChange={handleActivityChange}
        />
      </main>

      <footer className="relative z-20 border-t border-emerald-100/80 bg-white/80 py-4 text-center text-xs text-slate-500">
        Liên Châu — Go With You • Sự kiện Giáng Sinh Công Ty
      </footer>
    </div>
  );
}
