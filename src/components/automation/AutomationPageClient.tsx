"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  Database,
  Download,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  AUTOMATION_DEPARTMENTS,
  AutomationRequest,
  AutomationRequestPayload,
  AutomationStatus,
  STATUS_LABELS,
} from "@/types/automation";
import {
  AUTOMATION_ADMIN_STORAGE_KEY,
  AutomationAdminModal,
  AutomationAdminSession,
} from "./AutomationAdminModal";
import { AutomationDetailModal } from "./AutomationDetailModal";
import { AutomationFormModal } from "./AutomationFormModal";
import { AutomationKpiCards } from "./AutomationKpiCards";
import { AutomationTable } from "./AutomationTable";
import { DepartmentChart } from "./DepartmentChart";
import { exportAutomationExcel } from "./exportAutomationExcel";
import { SAMPLE_AUTOMATION_REQUESTS } from "./sampleData";

const LOCAL_STORAGE_KEY = "lien_chau_automation_requests_v1";

export function AutomationPageClient() {
  const [records, setRecords] = useState<AutomationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [storageMode, setStorageMode] = useState<"supabase" | "local">("supabase");
  const [dbWarning, setDbWarning] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | AutomationStatus>("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AutomationRequest | null>(
    null
  );
  const [detailRecord, setDetailRecord] = useState<AutomationRequest | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  // Admin auth state
  const [adminSession, setAdminSession] =
    useState<AutomationAdminSession | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const isAdmin = Boolean(adminSession);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(AUTOMATION_ADMIN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AutomationAdminSession;
        if (parsed?.username) setAdminSession(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAdminLoginSuccess = (session: AutomationAdminSession) => {
    setAdminSession(session);
    setAdminModalOpen(false);
    try {
      sessionStorage.setItem(
        AUTOMATION_ADMIN_STORAGE_KEY,
        JSON.stringify(session)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    try {
      sessionStorage.removeItem(AUTOMATION_ADMIN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const loadLocalRecords = useCallback((): AutomationRequest[] => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const saveLocalRecords = useCallback((items: AutomationRequest[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const fetchRecords = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);

      const supabase = getSupabaseClient();
      if (!isSupabaseConfigured || !supabase) {
        setStorageMode("local");
        setDbWarning(
          "Supabase chưa được cấu hình. Dữ liệu đang lưu tạm trên trình duyệt này."
        );
        setRecords(loadLocalRecords());
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const { data, error } = await supabase
        .from("automation_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setStorageMode("local");
        setDbWarning(
          `Chưa kết nối được bảng automation_requests trên Supabase (${error.message}). Vui lòng chạy file supabase/migration_automation_requests.sql trong Supabase SQL Editor. Hiện đang dùng bộ nhớ tạm trình duyệt.`
        );
        setRecords(loadLocalRecords());
      } else {
        setStorageMode("supabase");
        setDbWarning(null);
        setRecords((data as AutomationRequest[]) ?? []);
      }

      setLoading(false);
      setRefreshing(false);
    },
    [loadLocalRecords]
  );

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  // Realtime sync when using Supabase
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!isSupabaseConfigured || !supabase || storageMode !== "supabase") {
      return;
    }

    const channel = supabase
      .channel("automation_requests_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "automation_requests" },
        () => {
          fetchRecords(true);
        }
      )
      .subscribe();

    const handleExportExcel = async () => {
    if (filteredRecords.length === 0 || exportingExcel) return;
    setExportingExcel(true);
    try {
      await exportAutomationExcel(filteredRecords);
    } finally {
      setExportingExcel(false);
    }
  };

  return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRecords, storageMode]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (departmentFilter && item.department !== departmentFilter) {
        return false;
      }
      if (statusFilter && item.automation_status !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          item.job_name,
          item.requester_name,
          item.employee_id,
          item.current_description,
          item.solution_notes,
          item.department,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, searchQuery, departmentFilter, statusFilter]);

  const hasSampleRecords = useMemo(
    () => records.some((r) => r.is_sample),
    [records]
  );

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (record: AutomationRequest) => {
    if (!isAdmin) return;
    setEditingRecord(record);
    setModalOpen(true);
  };

  const handleSubmitForm = async (payload: AutomationRequestPayload) => {
    if (editingRecord && !isAdmin) return;
    setIsSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      if (storageMode === "supabase" && supabase) {
        if (editingRecord) {
          const { data, error } = await supabase
            .from("automation_requests")
            .update(payload)
            .eq("id", editingRecord.id)
            .select()
            .single();
          if (error) throw new Error(error.message);
          setRecords((prev) =>
            prev.map((r) =>
              r.id === editingRecord.id ? (data as AutomationRequest) : r
            )
          );
        } else {
          const { data, error } = await supabase
            .from("automation_requests")
            .insert(payload)
            .select()
            .single();
          if (error) throw new Error(error.message);
          setRecords((prev) => [data as AutomationRequest, ...prev]);
        }
      } else {
        const now = new Date().toISOString();
        if (editingRecord) {
          const next = records.map((r) =>
            r.id === editingRecord.id ? { ...r, ...payload, updated_at: now } : r
          );
          setRecords(next);
          saveLocalRecords(next);
        } else {
          const newItem: AutomationRequest = {
            ...payload,
            id: crypto.randomUUID(),
            created_at: now,
            updated_at: now,
          };
          const next = [newItem, ...records];
          setRecords(next);
          saveLocalRecords(next);
        }
      }
      setModalOpen(false);
      setEditingRecord(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInlineStatusChange = async (
    id: string,
    status: AutomationStatus
  ) => {
    if (!isAdmin) return;
    const supabase = getSupabaseClient();
    if (storageMode === "supabase" && supabase) {
      const { error } = await supabase
        .from("automation_requests")
        .update({ automation_status: status })
        .eq("id", id);
      if (error) return;
      setRecords((prev) =>
        prev.map((r) => (r.id === id ? { ...r, automation_status: status } : r))
      );
    } else {
      const next = records.map((r) =>
        r.id === id
          ? { ...r, automation_status: status, updated_at: new Date().toISOString() }
          : r
      );
      setRecords(next);
      saveLocalRecords(next);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    const supabase = getSupabaseClient();
    if (storageMode === "supabase" && supabase) {
      const { error } = await supabase
        .from("automation_requests")
        .delete()
        .eq("id", id);
      if (error) return;
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } else {
      const next = records.filter((r) => r.id !== id);
      setRecords(next);
      saveLocalRecords(next);
    }
  };

  const handleInsertSamples = async () => {
    setSampleLoading(true);
    try {
      const supabase = getSupabaseClient();
      if (storageMode === "supabase" && supabase) {
        const { data, error } = await supabase
          .from("automation_requests")
          .insert(SAMPLE_AUTOMATION_REQUESTS)
          .select();
        if (!error && data) {
          setRecords((prev) => [...(data as AutomationRequest[]), ...prev]);
        }
      } else {
        const now = new Date().toISOString();
        const sampleItems: AutomationRequest[] = SAMPLE_AUTOMATION_REQUESTS.map(
          (item) => ({
            ...item,
            id: crypto.randomUUID(),
            created_at: now,
            updated_at: now,
          })
        );
        const next = [...sampleItems, ...records];
        setRecords(next);
        saveLocalRecords(next);
      }
    } finally {
      setSampleLoading(false);
    }
  };

  const handleClearSamples = async () => {
    setSampleLoading(true);
    try {
      const supabase = getSupabaseClient();
      if (storageMode === "supabase" && supabase) {
        const { error } = await supabase
          .from("automation_requests")
          .delete()
          .eq("is_sample", true);
        if (!error) {
          setRecords((prev) => prev.filter((r) => !r.is_sample));
        }
      } else {
        const next = records.filter((r) => !r.is_sample);
        setRecords(next);
        saveLocalRecords(next);
      }
    } finally {
      setSampleLoading(false);
    }
  };

  const handleExportExcel = async () => {
    if (filteredRecords.length === 0 || exportingExcel) return;
    setExportingExcel(true);
    try {
      await exportAutomationExcel(filteredRecords);
    } finally {
      setExportingExcel(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      className="min-h-screen bg-gradient-to-b from-emerald-50/40 via-slate-50 to-slate-50 text-slate-900"
    >
      {/* Top Header */}
      <header className="border-b border-emerald-200/70 bg-white/95 backdrop-blur-xs">
        <div className="flex w-full flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-sm">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Đăng ký Tự động hóa Công việc
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    storageMode === "supabase"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {storageMode === "supabase" ? "Đồng bộ chung" : "Lưu tạm trình duyệt"}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-500">
                Công ty Dệt Liên Châu · Dự án chuyển đổi tự động hóa các phòng ban
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span>Admin: {adminSession?.username}</span>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="ml-1 rounded p-0.5 text-emerald-700 transition hover:bg-emerald-200/70"
                  title="Đăng xuất Admin"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Shield className="h-3.5 w-3.5" />
                Đăng nhập Admin
              </button>
            )}

            <button
              type="button"
              onClick={() => fetchRecords(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Làm mới
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Đăng ký công việc
            </button>
          </div>
        </div>
      </header>

      <main className="w-full space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        {/* DB Warning Banner if fallback to localStorage */}
        {dbWarning && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{dbWarning}</span>
          </div>
        )}

        {/* KPI Cards */}
        <AutomationKpiCards records={records} />

        {/* Department Registration Chart */}
        <DepartmentChart
          records={records}
          selectedDepartment={departmentFilter}
          onSelectDepartment={setDepartmentFilter}
        />

        {/* Toolbar: Search, Filters, Export & Sample Data */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên việc, người đăng ký, mã NV, mô tả, giải pháp..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            >
              <option value="">Tất cả phòng ban</option>
              {AUTOMATION_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "" | AutomationStatus)
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            >
              <option value="">Tất cả trạng thái</option>
              {(Object.keys(STATUS_LABELS) as AutomationStatus[]).map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>

            {(searchQuery || departmentFilter || statusFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setDepartmentFilter("");
                  setStatusFilter("");
                }}
                className="shrink-0 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
              >
                Xóa lọc
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin &&
              (!hasSampleRecords ? (
                <button
                  type="button"
                  disabled={sampleLoading}
                  onClick={handleInsertSamples}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Thêm dữ liệu mẫu
                </button>
              ) : (
                <button
                  type="button"
                  disabled={sampleLoading}
                  onClick={handleClearSamples}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa dữ liệu mẫu
                </button>
              ))}

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={filteredRecords.length === 0 || exportingExcel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {exportingExcel
                ? "Đang xuất..."
                : `Xuất Excel (${filteredRecords.length})`}
            </button>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Đang tải danh sách công việc...
          </div>
        ) : (
          <AutomationTable
            records={filteredRecords}
            isAdmin={isAdmin}
            onSelectRow={(rec) => setDetailRecord(rec)}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            onStatusChange={handleInlineStatusChange}
          />
        )}
      </main>

      <AutomationDetailModal
        record={detailRecord}
        isAdmin={isAdmin}
        onClose={() => setDetailRecord(null)}
        onEdit={handleOpenEdit}
      />

      <AutomationFormModal
        isOpen={modalOpen}
        isAdmin={isAdmin}
        initialData={editingRecord}
        isSubmitting={isSubmitting}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={handleSubmitForm}
      />

      <AutomationAdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}
