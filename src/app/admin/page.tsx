"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { FestiveBackground } from "@/components/FestiveBackground";
import { RegistrationsList } from "@/components/RegistrationsList";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminSession } from "@/lib/adminAuth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { RegistrationRecord } from "@/types/registration";
import { AlertTriangle, LogOut, ShieldCheck } from "lucide-react";

const ADMIN_SESSION_KEY = "lienchau_noel_admin_session";

export default function AdminPage() {
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminSession;
        if (parsed && Array.isArray(parsed.allowedActivities)) {
          setAdminSession(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const fetchRegistrations = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setLoading(true);
    setFetchError(null);
    try {
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRegistrations((data as RegistrationRecord[]) ?? []);
    } catch (err: unknown) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Không thể tải dữ liệu từ Supabase."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminSession) {
      fetchRegistrations();
    }
  }, [adminSession, fetchRegistrations]);

  const handleAdminLoginSuccess = (session: AdminSession) => {
    setAdminSession(session);
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage access errors
    }
  };

  const scopedRegistrations = useMemo(() => {
    if (!adminSession) return [];
    return registrations.filter((r) =>
      adminSession.allowedActivities.includes(r.activity_type)
    );
  }, [adminSession, registrations]);

  const totalMembersCount = useMemo(
    () =>
      scopedRegistrations.reduce(
        (sum, r) => sum + (r.members?.length ?? 0),
        0
      ),
    [scopedRegistrations]
  );

  return (
    <div className="relative min-h-screen flex flex-col">
      <FestiveBackground />
      <Header mode="admin" />

      <main className="relative z-20 mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 space-y-6">
        {!isSupabaseConfigured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 shadow-xs">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <p className="font-bold">Chưa kết nối Supabase</p>
              <p className="text-xs leading-relaxed">
                Hãy kiểm tra biến môi trường{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
              </p>
            </div>
          </div>
        )}

        {fetchError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            Lỗi tải dữ liệu: {fetchError}
          </div>
        )}

        {adminSession ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-white/95 px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#165b38]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1f7a4c]" />
                  <span>{adminSession.label}</span>
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {scopedRegistrations.length} đội/thí sinh •{" "}
                  {totalMembersCount} thành viên
                </span>
              </div>
              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất ({adminSession.username})</span>
              </button>
            </div>

            <RegistrationsList
              registrations={scopedRegistrations}
              loading={loading}
              onRefresh={fetchRegistrations}
              allowedActivities={adminSession.allowedActivities}
            />
          </div>
        ) : (
          <AdminLogin onSuccess={handleAdminLoginSuccess} />
        )}
      </main>

      <footer className="relative z-20 border-t border-emerald-100 bg-white/80 py-4 text-center text-xs text-slate-500">
        Liên Châu — Go With You • Sự kiện Giáng Sinh Công Ty
      </footer>
    </div>
  );
}
