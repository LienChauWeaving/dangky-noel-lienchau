"use client";

import { useMemo, useState } from "react";
import { JUDGE_ACCOUNTS } from "@/lib/adminAuth";
import { exportHiddenStarScoresToXlsx } from "@/lib/exportExcel";
import { getSupabaseClient } from "@/lib/supabase";
import {
  CastingEventType,
  HIDDEN_STAR_TALENTS,
  HiddenStarCasting,
  HiddenStarScore,
  RegistrationRecord,
  isChristmasDanceDetails,
  isHiddenStarDetails,
} from "@/types/registration";
import {
  Award,
  Calendar,
  Download,
  Edit3,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface AdminHiddenStarPanelProps {
  eventType?: CastingEventType;
  castings: HiddenStarCasting[];
  scores: HiddenStarScore[];
  registrations: RegistrationRecord[];
  onUpdated: () => Promise<void> | void;
}

export function AdminHiddenStarPanel({
  eventType = "ngoi_sao_bi_an",
  castings,
  scores,
  registrations,
  onUpdated,
}: AdminHiddenStarPanelProps) {
  const isDance = eventType === "vu_dieu_giang_sinh";
  const [editingId, setEditingId] = useState<string | null>(null);
  const [characterCode, setCharacterCode] = useState("");
  const [stageName, setStageName] = useState("");
  const [realName, setRealName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("");
  const [talentType, setTalentType] = useState<string>(HIDDEN_STAR_TALENTS[0]);
  const [castingTime, setCastingTime] = useState("");
  const [hideRealIdentity, setHideRealIdentity] = useState(false);
  const [assignedJudges, setAssignedJudges] = useState<string[]>(
    JUDGE_ACCOUNTS.map((j) => j.username)
  );

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedCastingId, setExpandedCastingId] = useState<string | null>(
    null
  );

  const scopedRegs = useMemo(
    () => registrations.filter((r) => r.activity_type === eventType),
    [registrations, eventType]
  );

  const scopedCastings = useMemo(
    () =>
      castings.filter(
        (c) => (c.event_type ?? "ngoi_sao_bi_an") === eventType
      ),
    [castings, eventType]
  );

  const resetForm = () => {
    setEditingId(null);
    setCharacterCode("");
    setStageName("");
    setRealName("");
    setEmployeeId("");
    setDepartment("");
    setTalentType(isDance ? "Nhảy / Múa" : HIDDEN_STAR_TALENTS[0]);
    setCastingTime("");
    setHideRealIdentity(false);
    setAssignedJudges(JUDGE_ACCOUNTS.map((j) => j.username));
    setErrorMsg(null);
  };

  const handleQuickPick = (regId: string) => {
    const reg = scopedRegs.find((r) => r.id === regId);
    if (!reg) return;
    if (isDance) {
      setStageName(reg.team_name ?? "");
      setRealName(reg.team_name ?? "");
      setDepartment(reg.department ?? "");
      if (isChristmasDanceDetails(reg.details)) {
        setTalentType(
          `${reg.details.duration_minutes} phút • ${reg.details.member_count} TV`
        );
      }
      return;
    }
    const member = reg.members?.[0];
    setRealName(member?.name ?? reg.captain_name ?? "");
    setEmployeeId(member?.employee_id ?? "");
    setDepartment(reg.department ?? "");
    if (isHiddenStarDetails(reg.details)) {
      setTalentType(reg.details.talent_type);
    }
  };

  const handleEdit = (c: HiddenStarCasting) => {
    setEditingId(c.id);
    setCharacterCode(c.character_code);
    setStageName(c.stage_name ?? "");
    setRealName(c.real_name ?? "");
    setEmployeeId(c.employee_id ?? "");
    setDepartment(c.department ?? "");
    setTalentType(c.talent_type ?? HIDDEN_STAR_TALENTS[0]);
    setCastingTime(c.casting_time ?? "");
    setHideRealIdentity(c.hide_real_identity);
    setAssignedJudges(c.assigned_judges ?? []);
    setErrorMsg(null);
  };

  const toggleJudge = (username: string) => {
    setAssignedJudges((prev) =>
      prev.includes(username)
        ? prev.filter((u) => u !== username)
        : [...prev, username]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isDance) {
      if (!stageName.trim()) {
        setErrorMsg("Vui lòng nhập Tên tiết mục.");
        return;
      }
    } else if (!characterCode.trim()) {
      setErrorMsg("Vui lòng nhập Mã nhân vật (vd: H01 hoặc CS01).");
      return;
    }
    if (assignedJudges.length === 0) {
      setErrorMsg("Vui lòng chọn ít nhất 1 Ban Giám Khảo chấm điểm.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const autoCode = isDance
      ? characterCode.trim() ||
        `VD${String(scopedCastings.length + 1).padStart(2, "0")}`
      : characterCode.trim().toUpperCase();

    setSaving(true);
    try {
      const payload = {
        event_type: eventType,
        character_code: autoCode,
        stage_name: stageName.trim() || null,
        real_name: (realName.trim() || (isDance ? stageName.trim() : "")) || null,
        employee_id: employeeId.trim().toUpperCase() || null,
        department: department.trim() || null,
        talent_type: talentType.trim() || null,
        casting_time: castingTime.trim() || null,
        assigned_judges: assignedJudges,
        hide_real_identity: hideRealIdentity,
      };

      if (editingId) {
        const { error } = await supabase
          .from("hidden_star_castings")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("hidden_star_castings")
          .insert(payload);
        if (error) throw error;
      }

      resetForm();
      await onUpdated();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể lưu lịch casting. Hãy kiểm tra đã chạy SQL migration chưa."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (
      !window.confirm(
        `Xoá lịch casting "${code}"? Toàn bộ phiếu chấm liên quan cũng sẽ bị xoá.`
      )
    ) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("hidden_star_castings")
      .delete()
      .eq("id", id);
    if (!error) {
      if (editingId === id) resetForm();
      await onUpdated();
    }
  };

  const rankedSummary = useMemo(() => {
    return scopedCastings
      .map((c) => {
        const cScores = scores.filter((s) => s.casting_id === c.id);
        const count = cScores.length;
        const avgTotal =
          count > 0
            ? Number(
                (
                  cScores.reduce((sum, s) => sum + Number(s.total_score), 0) /
                  count
                ).toFixed(1)
              )
            : 0;
        const avgSkill =
          count > 0
            ? cScores.reduce((sum, s) => sum + Number(s.score_skill), 0) / count
            : 0;
        const avgCreat =
          count > 0
            ? cScores.reduce((sum, s) => sum + Number(s.score_creativity), 0) /
              count
            : 0;
        const avgStage =
          count > 0
            ? cScores.reduce((sum, s) => sum + Number(s.score_stage), 0) / count
            : 0;

        return {
          casting: c,
          cScores,
          avgTotal,
          avgSkill,
          avgCreat,
          avgStage,
        };
      })
      .sort(
        (a, b) =>
          b.avgTotal - a.avgTotal ||
          b.avgSkill - a.avgSkill ||
          b.avgCreat - a.avgCreat ||
          b.avgStage - a.avgStage
      );
  }, [scopedCastings, scores]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportHiddenStarScoresToXlsx(
        scopedCastings,
        scores,
        isDance
          ? {
              title:
                "LIÊN CHÂU — BẢNG TỔNG HỢP ĐIỂM VŨ ĐIỆU GIÁNG SINH (NOEL 2026)",
              sheetName: "Điểm Vũ điệu Giáng Sinh",
              filenamePrefix: "bang-diem-vu-dieu-giang-sinh",
            }
          : undefined
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form tạo / sửa Lịch Casting & Chọn BGK */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#c93b3b]" />
            <h3 className="text-sm font-bold text-slate-900">
              {editingId
                ? "Cập nhật lịch Casting & Phân công BGK"
                : isDance
                  ? "Thêm lịch Casting / Tiết mục Vũ Điệu Giáng Sinh"
                  : "Thêm lịch Casting / Nhân vật Ngôi Sao Bí Ẩn"}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {scopedRegs.length > 0 && !editingId && (
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleQuickPick(e.target.value);
                    e.target.value = "";
                  }
                }}
                className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-[#165b38] outline-none"
              >
                <option value="">
                  {isDance
                    ? "+ Chọn nhanh từ tiết mục đã ĐK"
                    : "+ Chọn nhanh từ thí sinh đã ĐK"}
                </option>
                {scopedRegs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {isDance
                      ? `${r.team_name} (${r.department})`
                      : `${r.members?.[0]?.employee_id} - ${r.captain_name} (${r.department})`}
                  </option>
                ))}
              </select>
            )}
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Huỷ sửa</span>
              </button>
            )}
          </div>
        </div>

        {isDance ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tên tiết mục <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                placeholder="Vd: Nhảy hiện đại Jingle Bell"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Bộ phận
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Vd: Dệt Kim / Văn Phòng"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thời gian & Địa điểm Casting
              </label>
              <input
                type="text"
                value={castingTime}
                onChange={(e) => setCastingTime(e.target.value)}
                placeholder="Vd: 14:00 • 19/12 • Hội trường"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Người đại diện / Nhóm (tuỳ chọn)
              </label>
              <input
                type="text"
                value={realName}
                onChange={(e) => setRealName(e.target.value)}
                placeholder="Tên nhóm hoặc người đại diện"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thời lượng & Số thành viên (ghi chú)
              </label>
              <input
                type="text"
                value={talentType}
                onChange={(e) => setTalentType(e.target.value)}
                placeholder="Vd: 4.5 phút • 8 TV"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mã nhân vật / Casting <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={characterCode}
                onChange={(e) => setCharacterCode(e.target.value)}
                placeholder="Vd: H01 hoặc CS01"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-[#1f7a4c]"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tên sân khấu (nếu có)
              </label>
              <input
                type="text"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                placeholder="Vd: Ánh Sao / Bóng Đêm"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thời gian & Địa điểm Casting
              </label>
              <input
                type="text"
                value={castingTime}
                onChange={(e) => setCastingTime(e.target.value)}
                placeholder="Vd: 14:00 • 05/12 • Phòng họp A"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Họ và tên thí sinh (tuỳ chọn)
              </label>
              <input
                type="text"
                value={realName}
                onChange={(e) => setRealName(e.target.value)}
                placeholder="Họ và tên thật"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mã NV & Bộ phận
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Mã NV"
                  className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-[#1f7a4c]"
                />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Bộ phận"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Loại tài năng
              </label>
              <select
                value={talentType}
                onChange={(e) => setTalentType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              >
                {HIDDEN_STAR_TALENTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {!isDance && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideRealIdentity}
              onChange={(e) => setHideRealIdentity(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#1f7a4c]"
            />
            <span>
              Ẩn tên thật & bộ phận trên màn hình Ban Giám Khảo (chỉ hiện Mã
              nhân vật, Tên sân khấu & Tài năng khi chấm Gala)
            </span>
          </label>
        )}

        {/* Chọn Ban Giám Khảo */}
        <div className="rounded-xl border border-emerald-100 bg-[#f6fbf8] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#165b38]">
              <Users className="h-3.5 w-3.5" />
              <span>
                Chọn Ban Giám Khảo chấm điểm ({assignedJudges.length}/
                {JUDGE_ACCOUNTS.length})
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                setAssignedJudges(JUDGE_ACCOUNTS.map((j) => j.username))
              }
              className="text-[11px] font-semibold text-[#1f7a4c] hover:underline cursor-pointer"
            >
              Chọn tất cả {JUDGE_ACCOUNTS.length} BGK
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {JUDGE_ACCOUNTS.map((j) => {
              const checked = assignedJudges.includes(j.username);
              return (
                <label
                  key={j.username}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    checked
                      ? "border-[#1f7a4c] bg-white text-[#165b38] shadow-2xs"
                      : "border-slate-200 bg-white/60 text-slate-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleJudge(j.username)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1f7a4c]"
                  />
                  <span>{j.fullName}</span>
                </label>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1f7a4c] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#165b38] disabled:opacity-60 cursor-pointer"
          >
            {editingId ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>
              {saving
                ? "Đang lưu..."
                : editingId
                  ? "Lưu cập nhật"
                  : "Thêm lịch casting"}
            </span>
          </button>
        </div>
      </form>

      {/* Bảng tổng hợp điểm tất cả BGK (Phụ lục 02) */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">
              Bảng tổng hợp điểm tất cả Ban Giám Khảo ({scopedCastings.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={scopedCastings.length === 0 || exporting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#1f7a4c] hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {exporting ? "Đang xuất..." : "Xuất bảng điểm (.xlsx)"}
            </span>
          </button>
        </div>

        {scopedCastings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            Chưa có lịch casting nào. Hãy thêm lịch ở biểu mẫu phía trên.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#165b38] text-white">
                  <th className="px-3 py-2.5 font-semibold">Hạng</th>
                  <th className="px-3 py-2.5 font-semibold">Mã / Nhân vật</th>
                  <th className="px-3 py-2.5 font-semibold">Casting / Tài năng</th>
                  {JUDGE_ACCOUNTS.map((j) => (
                    <th
                      key={j.username}
                      className="px-2.5 py-2.5 font-semibold text-center"
                    >
                      {j.fullName}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 font-semibold text-center">
                    TB / 100
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {rankedSummary.map((item, idx) => {
                  const { casting, cScores, avgTotal } = item;
                  const isExpanded = expandedCastingId === casting.id;
                  return (
                    <>
                      <tr
                        key={casting.id}
                        className="border-b border-slate-100 hover:bg-emerald-50/30"
                      >
                        <td className="px-3 py-2.5 font-bold text-[#c93b3b]">
                          {cScores.length > 0 ? `#${idx + 1}` : "—"}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900">
                            {casting.character_code}
                            {casting.stage_name
                              ? ` • ${casting.stage_name}`
                              : ""}
                          </div>
                          {casting.real_name && (
                            <div className="text-[11px] text-slate-600">
                              {casting.real_name}
                              {casting.department
                                ? ` (${casting.department})`
                                : ""}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          <div>{casting.talent_type ?? "—"}</div>
                          {casting.casting_time && (
                            <div className="text-[11px] text-slate-400">
                              {casting.casting_time}
                            </div>
                          )}
                        </td>
                        {JUDGE_ACCOUNTS.map((j) => {
                          const assigned = (
                            casting.assigned_judges ?? []
                          ).includes(j.username);
                          const score = cScores.find(
                            (s) => s.judge_username === j.username
                          );
                          return (
                            <td
                              key={j.username}
                              className="px-2.5 py-2.5 text-center"
                            >
                              {!assigned ? (
                                <span className="text-slate-300">—</span>
                              ) : score ? (
                                <span className="inline-block rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-[#165b38]">
                                  {Number(score.total_score)}
                                </span>
                              ) : (
                                <span className="text-[11px] text-amber-600">
                                  Chờ chấm
                                </span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-2.5 text-center">
                          <span className="rounded-lg bg-[#1f7a4c] px-2.5 py-1 font-extrabold text-white">
                            {cScores.length > 0 ? avgTotal : "—"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            {cScores.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCastingId(
                                    isExpanded ? null : casting.id
                                  )
                                }
                                className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                {isExpanded ? "Ẩn chi tiết" : "Chi tiết"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEdit(casting)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-[#1f7a4c] cursor-pointer"
                              title="Sửa lịch casting"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(casting.id, casting.character_code)
                              }
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              title="Xoá lịch casting"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/80 border-b border-slate-200">
                          <td
                            colSpan={5 + JUDGE_ACCOUNTS.length}
                            className="p-3"
                          >
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {cScores.map((s) => (
                                <div
                                  key={s.id}
                                  className="rounded-xl border border-slate-200 bg-white p-3 space-y-1 text-xs"
                                >
                                  <div className="flex items-center justify-between font-bold text-[#165b38]">
                                    <span>{s.judge_name}</span>
                                    <span>{Number(s.total_score)} / 100</span>
                                  </div>
                                  <div className="text-[11px] text-slate-600">
                                    Kỹ năng: <strong>{Number(s.score_skill)}</strong>/35 • Sáng tạo:{" "}
                                    <strong>{Number(s.score_creativity)}</strong>/25 • Sân khấu:{" "}
                                    <strong>{Number(s.score_stage)}</strong>/25 • Chuẩn bị:{" "}
                                    <strong>{Number(s.score_prep)}</strong>/15
                                  </div>
                                  {s.comment && (
                                    <p className="text-[11px] italic text-slate-600">
                                      &ldquo;{s.comment}&rdquo;
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
