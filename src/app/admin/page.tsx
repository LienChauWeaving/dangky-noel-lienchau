"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { FestiveBackground } from "@/components/FestiveBackground";
import { RegistrationsList } from "@/components/RegistrationsList";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminLockPanel } from "@/components/AdminLockPanel";
import { AdminSchedulePanel } from "@/components/AdminSchedulePanel";
import { AdminHiddenStarPanel } from "@/components/AdminHiddenStarPanel";
import { JudgeScoringPanel } from "@/components/JudgeScoringPanel";
import { AdminSession, JUDGE_ACCOUNTS } from "@/lib/adminAuth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  ActivitySetting,
  HiddenStarCasting,
  HiddenStarScore,
  MatchSchedule,
  RegistrationRecord,
  isChristmasDanceDetails,
} from "@/types/registration";
import {
  AlertTriangle,
  Calendar,
  ClipboardList,
  Lock,
  LogOut,
  Music,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const ADMIN_SESSION_KEY = "lienchau_noel_admin_session";
type AdminTab =
  | "registrations"
  | "schedules"
  | "hidden_star"
  | "dance_judging"
  | "locks";
type SportActivity = "da_bong" | "cau_long" | "keo_co";

export default function AdminPage() {
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("registrations");
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [activitySettings, setActivitySettings] = useState<ActivitySetting[]>(
    []
  );
  const [schedules, setSchedules] = useState<MatchSchedule[]>([]);
  const [castings, setCastings] = useState<HiddenStarCasting[]>([]);
  const [starScores, setStarScores] = useState<HiddenStarScore[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminSession;
        if (parsed && Array.isArray(parsed.allowedActivities)) {
          const isSuper = Boolean(
            parsed.isSuperAdmin ?? parsed.username === "ADMIN"
          );
          const role =
            parsed.role ??
            (isSuper
              ? "super_admin"
              : parsed.username.startsWith("BGK_")
                ? "judge"
                : "activity_admin");
          setAdminSession({
            ...parsed,
            role,
            isSuperAdmin: isSuper,
          });
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const fetchAllAdminData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setLoading(true);
    setFetchError(null);
    try {
      const [regRes, settingsRes, schedRes, castingRes, scoresRes] =
        await Promise.all([
          supabase
            .from("registrations")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("activity_settings").select("*"),
          supabase
            .from("match_schedules")
            .select("*")
            .order("created_at", { ascending: true }),
          supabase
            .from("hidden_star_castings")
            .select("*")
            .order("created_at", { ascending: true }),
          supabase
            .from("hidden_star_scores")
            .select("*")
            .order("scored_at", { ascending: false }),
        ]);

      if (regRes.error) throw regRes.error;
      setRegistrations((regRes.data as RegistrationRecord[]) ?? []);

      if (!settingsRes.error && settingsRes.data) {
        setActivitySettings(settingsRes.data as ActivitySetting[]);
      }
      if (!schedRes.error && schedRes.data) {
        setSchedules(schedRes.data as MatchSchedule[]);
      }
      if (!castingRes.error && castingRes.data) {
        setCastings(castingRes.data as HiddenStarCasting[]);
      }
      if (!scoresRes.error && scoresRes.data) {
        setStarScores(scoresRes.data as HiddenStarScore[]);
      }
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
      fetchAllAdminData();
    }
  }, [adminSession, fetchAllAdminData]);

  const handleAdminLoginSuccess = (session: AdminSession) => {
    setAdminSession(session);
    setActiveTab("registrations");
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    setActiveTab("registrations");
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

  const allowedSports = useMemo<SportActivity[]>(() => {
    if (!adminSession) return [];
    return adminSession.allowedActivities.filter(
      (a): a is SportActivity =>
        a === "da_bong" || a === "cau_long" || a === "keo_co"
    );
  }, [adminSession]);

  const canManageHiddenStar = Boolean(
    adminSession &&
      adminSession.role !== "judge" &&
      (adminSession.isSuperAdmin ||
        adminSession.allowedActivities.includes("ngoi_sao_bi_an"))
  );

  const canManageDance = Boolean(
    adminSession &&
      adminSession.role !== "judge" &&
      (adminSession.isSuperAdmin ||
        adminSession.allowedActivities.includes("vu_dieu_giang_sinh"))
  );

  const judgeFullName = useMemo(() => {
    if (!adminSession || adminSession.role !== "judge") return "";
    return (
      JUDGE_ACCOUNTS.find((j) => j.username === adminSession.username)
        ?.fullName ?? adminSession.label
    );
  }, [adminSession]);

  const totalMembersCount = useMemo(
    () =>
      scopedRegistrations.reduce(
        (sum, r) =>
          sum +
          (isChristmasDanceDetails(r.details)
            ? r.details.member_count
            : (r.members?.length ?? 0)),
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
            {/* Thanh thông tin phiên Admin / BGK */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-white/95 px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#165b38]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1f7a4c]" />
                  <span>{adminSession.label}</span>
                </span>
                {adminSession.role !== "judge" && (
                  <span className="text-sm font-bold text-slate-800">
                    {scopedRegistrations.length} đội/thí sinh •{" "}
                    {totalMembersCount} thành viên
                  </span>
                )}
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

            {adminSession.role === "judge" ? (
              <JudgeScoringPanel
                judgeUsername={adminSession.username}
                judgeFullName={judgeFullName}
                castings={castings}
                allScores={starScores.filter(
                  (s) => s.judge_username === adminSession.username
                )}
                onSaved={fetchAllAdminData}
              />
            ) : (
              <>
                {/* Điều hướng tab chức năng Admin */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("registrations")}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      activeTab === "registrations"
                        ? "bg-[#1f7a4c] text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                    }`}
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    <span>
                      Danh sách đăng ký ({scopedRegistrations.length})
                    </span>
                  </button>

                  {allowedSports.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("schedules")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                        activeTab === "schedules"
                          ? "bg-[#1f7a4c] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Lịch thi đấu & Kết quả</span>
                    </button>
                  )}

                  {canManageHiddenStar && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("hidden_star")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                        activeTab === "hidden_star"
                          ? "bg-[#1f7a4c] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Casting & Chấm điểm Ngôi sao</span>
                    </button>
                  )}

                  {canManageDance && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("dance_judging")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                        activeTab === "dance_judging"
                          ? "bg-[#1f7a4c] text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                      }`}
                    >
                      <Music className="h-3.5 w-3.5" />
                      <span>Casting & Chấm điểm Vũ điệu</span>
                    </button>
                  )}

                  {adminSession.isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("locks")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                        activeTab === "locks"
                          ? "bg-[#c93b3b] text-white shadow-xs"
                          : "border border-red-200 bg-white text-[#c93b3b] hover:bg-red-50"
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Khoá cổng đăng ký</span>
                    </button>
                  )}
                </div>

                {activeTab === "registrations" && (
                  <RegistrationsList
                    registrations={scopedRegistrations}
                    loading={loading}
                    onRefresh={fetchAllAdminData}
                    allowedActivities={adminSession.allowedActivities}
                  />
                )}

                {activeTab === "schedules" && allowedSports.length > 0 && (
                  <AdminSchedulePanel
                    allowedSports={allowedSports}
                    schedules={schedules}
                    registrations={scopedRegistrations}
                    onUpdated={fetchAllAdminData}
                  />
                )}

                {activeTab === "hidden_star" && canManageHiddenStar && (
                  <AdminHiddenStarPanel
                    eventType="ngoi_sao_bi_an"
                    castings={castings}
                    scores={starScores}
                    registrations={scopedRegistrations}
                    onUpdated={fetchAllAdminData}
                  />
                )}

                {activeTab === "dance_judging" && canManageDance && (
                  <AdminHiddenStarPanel
                    eventType="vu_dieu_giang_sinh"
                    castings={castings}
                    scores={starScores}
                    registrations={scopedRegistrations}
                    onUpdated={fetchAllAdminData}
                  />
                )}

                {activeTab === "locks" && adminSession.isSuperAdmin && (
                  <AdminLockPanel
                    settings={activitySettings}
                    adminUsername={adminSession.username}
                    onUpdated={fetchAllAdminData}
                  />
                )}
              </>
            )}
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
