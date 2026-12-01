"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { FestiveBackground } from "@/components/FestiveBackground";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { ActivityType, RegistrationRecord } from "@/types/registration";
import { AlertTriangle, Gift, Sparkles } from "lucide-react";

const ACTIVITY_PATHS: Record<ActivityType, string> = {
  da_bong: "/da-bong",
  cau_long: "/cau-long",
  keo_co: "/keo-co",
  creative_lab: "/creative-lab",
};

interface RegistrationPageClientProps {
  initialActivity?: ActivityType;
}

export function RegistrationPageClient({
  initialActivity = "da_bong",
}: RegistrationPageClientProps) {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);

  const fetchRegistrations = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setRegistrations(data as RegistrationRecord[]);
      }
    } catch {
      // Ignore background prefetch errors on public form
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const handleActivityChange = (activity: ActivityType) => {
    const targetPath = ACTIVITY_PATHS[activity];
    if (typeof window !== "undefined" && window.location.pathname !== targetPath) {
      window.history.replaceState(null, "", targetPath);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FestiveBackground />
      <Header mode="register" />

      <main className="relative z-20 mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8 space-y-6">
        {/* Hero Noel Lung Linh */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#0f4c2e] via-[#176940] to-[#0c3a23] p-6 text-white shadow-2xl shadow-emerald-950/30 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-red-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl"
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Giáng Sinh Rực Rỡ • Gắn Kết Đam Mê</span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Cổng Đăng Ký Sự Kiện Noel Liên Châu
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/90">
                Chọn hạng mục thi đấu{" "}
                <span className="font-semibold text-amber-200">Hội thao</span>{" "}
                hoặc{" "}
                <span className="font-semibold text-amber-200">
                  Creative Lab
                </span>{" "}
                bên dưới để ghi danh cùng đồng đội và toả sáng mùa lễ hội!
              </p>
            </div>

            <div className="hidden shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-semibold text-amber-100 backdrop-blur-xs md:flex">
              <Gift className="h-5 w-5 text-red-400" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-emerald-200">
                  Chuỗi hoạt động
                </div>
                <div className="text-sm font-bold text-white">
                  Hội thao & Sáng tạo
                </div>
              </div>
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
          onRegistered={fetchRegistrations}
          initialActivity={initialActivity}
          onActivityChange={handleActivityChange}
        />
      </main>

      <footer className="relative z-20 border-t border-emerald-200/70 bg-white/85 py-4 text-center text-xs font-medium text-slate-600 backdrop-blur-xs">
        🎄 Liên Châu — Go With You • Chúc Mừng Giáng Sinh An Lành & Hạnh Phúc ❄️
      </footer>
    </div>
  );
}
