"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { RegistrationForm } from "@/components/RegistrationForm";
import { RegistrationsList } from "@/components/RegistrationsList";
import { AdminLogin } from "@/components/AdminLogin";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { RegistrationRecord } from "@/types/registration";
import { AlertTriangle, LogOut } from "lucide-react";

const ADMIN_SESSION_KEY = "lienchau_noel_admin";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"register" | "list">("register");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
        setIsAdminAuthenticated(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage access errors
    }
  };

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
    fetchRegistrations();
  }, [fetchRegistrations]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalCount={registrations.length}
        isAdminAuthenticated={isAdminAuthenticated}
      />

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
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, đồng thời chạy file{" "}
                <code>supabase/schema.sql</code> trong Supabase SQL Editor.
              </p>
            </div>
          </div>
        )}

        {fetchError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            Lỗi tải dữ liệu: {fetchError}
          </div>
        )}

        {activeTab === "register" ? (
          <RegistrationForm
            existingRegistrations={registrations}
            onRegistered={fetchRegistrations}
          />
        ) : isAdminAuthenticated ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất quản trị</span>
              </button>
            </div>
            <RegistrationsList
              registrations={registrations}
              loading={loading}
              onRefresh={fetchRegistrations}
            />
          </div>
        ) : (
          <AdminLogin onSuccess={handleAdminLoginSuccess} />
        )}
      </main>

      <footer className="border-t border-emerald-100 bg-white/80 py-4 text-center text-xs text-slate-500">
        Liên Châu — Go With You • Sự kiện Giáng Sinh Công Ty
      </footer>
    </div>
  );
}
