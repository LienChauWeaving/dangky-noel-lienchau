"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { ActivityType, RegistrationRecord } from "@/types/registration";
import { AlertTriangle } from "lucide-react";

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
    <div className="min-h-screen flex flex-col">
      <Header mode="register" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8 space-y-6">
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

      <footer className="border-t border-emerald-100 bg-white/80 py-4 text-center text-xs text-slate-500">
        Liên Châu — Go With You • Sự kiện Giáng Sinh Công Ty
      </footer>
    </div>
  );
}
