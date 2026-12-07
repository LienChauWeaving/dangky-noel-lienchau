"use client";

import { useMemo, useState } from "react";
import {
  ACTIVITY_LABELS,
  BADMINTON_LABELS,
  MATCH_STATUS_LABELS,
  MatchSchedule,
  MatchStatus,
  RegistrationRecord,
} from "@/types/registration";
import { getSupabaseClient } from "@/lib/supabase";
import {
  Calendar,
  Edit3,
  Plus,
  Save,
  Trash2,
  Trophy,
  X,
} from "lucide-react";

type SportActivity = "da_bong" | "cau_long" | "keo_co";

interface AdminSchedulePanelProps {
  allowedSports: SportActivity[];
  schedules: MatchSchedule[];
  registrations: RegistrationRecord[];
  onUpdated: () => Promise<void> | void;
}

function formatTeamMembers(reg: RegistrationRecord): string {
  return (reg.members ?? [])
    .map((m) => (m.employee_id ? `${m.name} (${m.employee_id})` : m.name))
    .join(", ");
}

export function AdminSchedulePanel({
  allowedSports,
  schedules,
  registrations,
  onUpdated,
}: AdminSchedulePanelProps) {
  const [selectedSport, setSelectedSport] = useState<SportActivity>(
    allowedSports[0] ?? "da_bong"
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  const [subCategory, setSubCategory] = useState("");
  const [roundName, setRoundName] = useState("");
  const [matchTime, setMatchTime] = useState("");
  const [teamAName, setTeamAName] = useState("");
  const [teamAMembers, setTeamAMembers] = useState("");
  const [teamBName, setTeamBName] = useState("");
  const [teamBMembers, setTeamBMembers] = useState("");
  const [scoreA, setScoreA] = useState("");
  const [scoreB, setScoreB] = useState("");
  const [winner, setWinner] = useState("");
  const [status, setStatus] = useState<MatchStatus>("sap_dien_ra");
  const [note, setNote] = useState("");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sportRegistrations = useMemo(
    () => registrations.filter((r) => r.activity_type === selectedSport),
    [registrations, selectedSport]
  );

  const visibleSchedules = useMemo(
    () => schedules.filter((s) => s.activity_type === selectedSport),
    [schedules, selectedSport]
  );

  const resetForm = () => {
    setEditingId(null);
    setSubCategory("");
    setRoundName("");
    setMatchTime("");
    setTeamAName("");
    setTeamAMembers("");
    setTeamBName("");
    setTeamBMembers("");
    setScoreA("");
    setScoreB("");
    setWinner("");
    setStatus("sap_dien_ra");
    setNote("");
    setErrorMsg(null);
  };

  const handleEdit = (match: MatchSchedule) => {
    setSelectedSport(match.activity_type);
    setEditingId(match.id);
    setSubCategory(match.sub_category ?? "");
    setRoundName(match.round_name);
    setMatchTime(match.match_time ?? "");
    setTeamAName(match.team_a_name);
    setTeamAMembers(match.team_a_members ?? "");
    setTeamBName(match.team_b_name);
    setTeamBMembers(match.team_b_members ?? "");
    setScoreA(match.score_a ?? "");
    setScoreB(match.score_b ?? "");
    setWinner(match.winner ?? "");
    setStatus(match.status);
    setNote(match.note ?? "");
    setErrorMsg(null);
  };

  const handleQuickPickTeam = (side: "A" | "B", regId: string) => {
    const reg = sportRegistrations.find((r) => r.id === regId);
    if (!reg) return;
    const membersStr = formatTeamMembers(reg);
    if (side === "A") {
      setTeamAName(reg.team_name);
      setTeamAMembers(membersStr);
    } else {
      setTeamBName(reg.team_name);
      setTeamBMembers(membersStr);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!roundName.trim() || !teamAName.trim() || !teamBName.trim()) {
      setErrorMsg("Vui lòng nhập tên vòng đấu, Đội A và Đội B.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSaving(true);
    try {
      const payload = {
        activity_type: selectedSport,
        sub_category: subCategory.trim() || null,
        round_name: roundName.trim(),
        match_time: matchTime.trim() || null,
        team_a_name: teamAName.trim(),
        team_a_members: teamAMembers.trim() || null,
        team_b_name: teamBName.trim(),
        team_b_members: teamBMembers.trim() || null,
        score_a: scoreA.trim() || null,
        score_b: scoreB.trim() || null,
        winner: winner.trim() || null,
        status,
        note: note.trim() || null,
      };

      if (editingId) {
        const { error } = await supabase
          .from("match_schedules")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("match_schedules")
          .insert(payload);
        if (error) throw error;
      }

      resetForm();
      await onUpdated();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể lưu lịch thi đấu. Hãy kiểm tra đã chạy SQL migration chưa."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Bạn có chắc muốn xoá trận đấu này?")) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("match_schedules")
      .delete()
      .eq("id", id);
    if (!error) {
      if (editingId === id) resetForm();
      await onUpdated();
    }
  };

  return (
    <div className="space-y-6">
      {/* Chọn môn nếu quản lý nhiều môn */}
      {allowedSports.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {allowedSports.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setSelectedSport(sp);
                resetForm();
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                selectedSport === sp
                  ? "bg-[#1f7a4c] text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              {ACTIVITY_LABELS[sp]}
            </button>
          ))}
        </div>
      )}

      {/* Form thêm / sửa trận đấu */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#1f7a4c]" />
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? "Cập nhật trận đấu" : "Thêm lịch thi đấu & kết quả"} —{" "}
              <span className="text-[#1f7a4c]">
                {ACTIVITY_LABELS[selectedSport]}
              </span>
            </h3>
          </div>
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Vòng / Tên trận <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={roundName}
              onChange={(e) => setRoundName(e.target.value)}
              placeholder="Vd: Bảng A - Trận 1 / Chung kết"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nội dung / Bảng (tuỳ chọn)
            </label>
            {selectedSport === "cau_long" ? (
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              >
                <option value="">-- Chung --</option>
                <option value="Đơn nam">{BADMINTON_LABELS.don_nam}</option>
                <option value="Đơn nữ">{BADMINTON_LABELS.don_nu}</option>
                <option value="Đôi nam nữ">
                  {BADMINTON_LABELS.doi_nam_nu}
                </option>
              </select>
            ) : (
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="Vd: Bảng A / Trận tranh hạng 3"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Thời gian & Sân đấu
            </label>
            <input
              type="text"
              value={matchTime}
              onChange={(e) => setMatchTime(e.target.value)}
              placeholder="Vd: 14:00 • 14/12 • Sân 1"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
            />
          </div>
        </div>

        {/* Đội A & Đội B */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Đội A */}
          <div className="rounded-xl border border-emerald-100 bg-[#f6fbf8] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#165b38]">ĐỘI A</span>
              {sportRegistrations.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleQuickPickTeam("A", e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="max-w-[180px] rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[11px] text-slate-700 outline-none"
                >
                  <option value="">+ Chọn từ đội đã ĐK</option>
                  {sportRegistrations.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.team_name} ({r.department})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <input
              type="text"
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              placeholder="Tên đội A *"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              required
            />
            <textarea
              rows={2}
              value={teamAMembers}
              onChange={(e) => setTeamAMembers(e.target.value)}
              placeholder="Danh sách thành viên đội A (tuỳ chọn)..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1f7a4c]"
            />
          </div>

          {/* Đội B */}
          <div className="rounded-xl border border-red-100 bg-[#fdf6f5] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#c93b3b]">ĐỘI B</span>
              {sportRegistrations.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleQuickPickTeam("B", e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="max-w-[180px] rounded-lg border border-red-200 bg-white px-2 py-1 text-[11px] text-slate-700 outline-none"
                >
                  <option value="">+ Chọn từ đội đã ĐK</option>
                  {sportRegistrations.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.team_name} ({r.department})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <input
              type="text"
              value={teamBName}
              onChange={(e) => setTeamBName(e.target.value)}
              placeholder="Tên đội B *"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              required
            />
            <textarea
              rows={2}
              value={teamBMembers}
              onChange={(e) => setTeamBMembers(e.target.value)}
              placeholder="Danh sách thành viên đội B (tuỳ chọn)..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1f7a4c]"
            />
          </div>
        </div>

        {/* Tỷ số & Trạng thái */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Điểm / Tỷ số Đội A
            </label>
            <input
              type="text"
              value={scoreA}
              onChange={(e) => setScoreA(e.target.value)}
              placeholder="Vd: 2"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Điểm / Tỷ số Đội B
            </label>
            <input
              type="text"
              value={scoreB}
              onChange={(e) => setScoreB(e.target.value)}
              placeholder="Vd: 1"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as MatchStatus)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
            >
              <option value="sap_dien_ra">Sắp diễn ra</option>
              <option value="dang_dau">Đang thi đấu</option>
              <option value="da_ket_thuc">Đã kết thúc</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Đội thắng (tuỳ chọn)
            </label>
            <input
              type="text"
              value={winner}
              onChange={(e) => setWinner(e.target.value)}
              placeholder="Tên đội thắng"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1f7a4c]"
            />
          </div>
        </div>

        <div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ghi chú thêm (vd: Tỷ số các set 15-10, 15-12...)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1f7a4c]"
          />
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
                  : "Thêm trận đấu"}
            </span>
          </button>
        </div>
      </form>

      {/* Danh sách trận đấu đã tạo */}
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-slate-800">
          Lịch thi đấu đã tạo ({visibleSchedules.length})
        </h4>
        {visibleSchedules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
            Chưa có lịch thi đấu nào cho môn {ACTIVITY_LABELS[selectedSport]}.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {visibleSchedules.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#165b38]">
                      {m.round_name}
                    </span>
                    {m.sub_category && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                        {m.sub_category}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        m.status === "da_ket_thuc"
                          ? "bg-slate-200 text-slate-700"
                          : m.status === "dang_dau"
                            ? "bg-red-100 text-[#c93b3b]"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {MATCH_STATUS_LABELS[m.status]}
                    </span>
                    {m.match_time && (
                      <span className="text-slate-500">🕒 {m.match_time}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Sửa / Tỷ số</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Xoá trận"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-2 rounded-xl bg-slate-50/70 p-3 sm:grid-cols-[1fr_auto_1fr]">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      {m.team_a_name}
                    </div>
                    {m.team_a_members && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {m.team_a_members}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-2 px-3 py-1">
                    <span className="min-w-[2rem] rounded-lg bg-white px-2.5 py-1 text-center text-base font-extrabold text-[#165b38] shadow-2xs border border-slate-200">
                      {m.score_a ?? "-"}
                    </span>
                    <span className="text-xs font-bold text-slate-400">VS</span>
                    <span className="min-w-[2rem] rounded-lg bg-white px-2.5 py-1 text-center text-base font-extrabold text-[#c93b3b] shadow-2xs border border-slate-200">
                      {m.score_b ?? "-"}
                    </span>
                  </div>

                  <div className="sm:text-right">
                    <div className="font-bold text-slate-900 text-sm">
                      {m.team_b_name}
                    </div>
                    {m.team_b_members && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {m.team_b_members}
                      </p>
                    )}
                  </div>
                </div>

                {(m.winner || m.note) && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    {m.winner && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#165b38]">
                        <Trophy className="h-3.5 w-3.5 text-amber-500" />
                        Thắng: {m.winner}
                      </span>
                    )}
                    {m.note && <span>📝 {m.note}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
