"use client";

import { useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import {
  CastingEventType,
  HiddenStarCasting,
  HiddenStarScore,
} from "@/types/registration";
import {
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  History,
  Music,
  Save,
  Sparkles,
} from "lucide-react";

interface JudgeScoringPanelProps {
  judgeUsername: string;
  judgeFullName: string;
  castings: HiddenStarCasting[];
  allScores: HiddenStarScore[];
  onSaved: () => Promise<void> | void;
}

export function JudgeScoringPanel({
  judgeUsername,
  judgeFullName,
  castings,
  allScores,
  onSaved,
}: JudgeScoringPanelProps) {
  const [eventFilter, setEventFilter] =
    useState<CastingEventType>("ngoi_sao_bi_an");

  const allAssignedCastings = useMemo(
    () =>
      castings.filter((c) => (c.assigned_judges ?? []).includes(judgeUsername)),
    [castings, judgeUsername]
  );

  const hiddenStarCount = useMemo(
    () =>
      allAssignedCastings.filter(
        (c) => (c.event_type ?? "ngoi_sao_bi_an") === "ngoi_sao_bi_an"
      ).length,
    [allAssignedCastings]
  );

  const danceCount = useMemo(
    () =>
      allAssignedCastings.filter(
        (c) => c.event_type === "vu_dieu_giang_sinh"
      ).length,
    [allAssignedCastings]
  );

  const effectiveEventFilter: CastingEventType =
    eventFilter === "vu_dieu_giang_sinh" && danceCount === 0 && hiddenStarCount > 0
      ? "ngoi_sao_bi_an"
      : eventFilter === "ngoi_sao_bi_an" &&
          hiddenStarCount === 0 &&
          danceCount > 0
        ? "vu_dieu_giang_sinh"
        : eventFilter;

  const assignedCastings = useMemo(
    () =>
      allAssignedCastings.filter(
        (c) => (c.event_type ?? "ngoi_sao_bi_an") === effectiveEventFilter
      ),
    [allAssignedCastings, effectiveEventFilter]
  );

  // Chỉ lọc lịch sử đánh giá của chính BGK này — không bao giờ hiển thị điểm của BGK khác
  const myScores = useMemo(
    () => allScores.filter((s) => s.judge_username === judgeUsername),
    [allScores, judgeUsername]
  );

  const myScopedScores = useMemo(() => {
    const ids = new Set(assignedCastings.map((c) => c.id));
    return myScores.filter((s) => ids.has(s.casting_id));
  }, [myScores, assignedCastings]);

  const [selectedCastingId, setSelectedCastingId] = useState<string>(
    assignedCastings[0]?.id ?? ""
  );

  const activeCasting = useMemo(
    () =>
      assignedCastings.find((c) => c.id === selectedCastingId) ??
      assignedCastings[0] ??
      null,
    [assignedCastings, selectedCastingId]
  );

  const existingMyScore = useMemo(
    () =>
      activeCasting
        ? myScores.find((s) => s.casting_id === activeCasting.id) ?? null
        : null,
    [activeCasting, myScores]
  );

  const [scoreSkill, setScoreSkill] = useState<string>("");
  const [noteSkill, setNoteSkill] = useState<string>("");
  const [scoreCreativity, setScoreCreativity] = useState<string>("");
  const [noteCreativity, setNoteCreativity] = useState<string>("");
  const [scoreStage, setScoreStage] = useState<string>("");
  const [noteStage, setNoteStage] = useState<string>("");
  const [scorePrep, setScorePrep] = useState<string>("");
  const [notePrep, setNotePrep] = useState<string>("");
  const [comment, setComment] = useState<string>("");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadScoreIntoForm = (castingId: string) => {
    setSelectedCastingId(castingId);
    setErrorMsg(null);
    setSuccessMsg(null);
    const found = myScores.find((s) => s.casting_id === castingId);
    if (found) {
      setScoreSkill(String(found.score_skill));
      setNoteSkill(found.note_skill ?? "");
      setScoreCreativity(String(found.score_creativity));
      setNoteCreativity(found.note_creativity ?? "");
      setScoreStage(String(found.score_stage));
      setNoteStage(found.note_stage ?? "");
      setScorePrep(String(found.score_prep));
      setNotePrep(found.note_prep ?? "");
      setComment(found.comment ?? "");
    } else {
      setScoreSkill("");
      setNoteSkill("");
      setScoreCreativity("");
      setNoteCreativity("");
      setScoreStage("");
      setNoteStage("");
      setScorePrep("");
      setNotePrep("");
      setComment("");
    }
  };

  const totalScore = useMemo(() => {
    const s1 = Number(scoreSkill) || 0;
    const s2 = Number(scoreCreativity) || 0;
    const s3 = Number(scoreStage) || 0;
    const s4 = Number(scorePrep) || 0;
    return Number((s1 + s2 + s3 + s4).toFixed(2));
  }, [scoreSkill, scoreCreativity, scoreStage, scorePrep]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCasting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const v1 = Number(scoreSkill);
    const v2 = Number(scoreCreativity);
    const v3 = Number(scoreStage);
    const v4 = Number(scorePrep);

    if (
      scoreSkill === "" ||
      scoreCreativity === "" ||
      scoreStage === "" ||
      scorePrep === "" ||
      Number.isNaN(v1) ||
      Number.isNaN(v2) ||
      Number.isNaN(v3) ||
      Number.isNaN(v4)
    ) {
      setErrorMsg("Vui lòng nhập đầy đủ điểm cho cả 4 tiêu chí.");
      return;
    }

    if (v1 < 0 || v1 > 35) {
      setErrorMsg("Điểm Kỹ năng và chất lượng biểu diễn phải từ 0 đến 35.");
      return;
    }
    if (v2 < 0 || v2 > 25) {
      setErrorMsg("Điểm Sáng tạo và bất ngờ phải từ 0 đến 25.");
      return;
    }
    if (v3 < 0 || v3 > 25) {
      setErrorMsg("Điểm Làm chủ sân khấu phải từ 0 đến 25.");
      return;
    }
    if (v4 < 0 || v4 > 15) {
      setErrorMsg("Điểm Chuẩn bị và phối hợp phải từ 0 đến 15.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSaving(true);
    try {
      const payload = {
        casting_id: activeCasting.id,
        judge_username: judgeUsername,
        judge_name: judgeFullName,
        score_skill: v1,
        note_skill: noteSkill.trim() || null,
        score_creativity: v2,
        note_creativity: noteCreativity.trim() || null,
        score_stage: v3,
        note_stage: noteStage.trim() || null,
        score_prep: v4,
        note_prep: notePrep.trim() || null,
        total_score: Number((v1 + v2 + v3 + v4).toFixed(2)),
        comment: comment.trim() || null,
        scored_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("hidden_star_scores")
        .upsert(payload, { onConflict: "casting_id,judge_username" });

      if (error) throw error;

      setSuccessMsg(
        `Đã lưu phiếu chấm điểm cho nhân vật ${activeCasting.character_code} (${payload.total_score}/100 điểm).`
      );
      await onSaved();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể lưu phiếu chấm điểm."
      );
    } finally {
      setSaving(false);
    }
  };

  if (allAssignedCastings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center space-y-2">
        <Sparkles className="mx-auto h-8 w-8 text-[#c93b3b]" />
        <h3 className="text-base font-bold text-slate-800">
          Chưa có lịch casting được phân công
        </h3>
        <p className="text-xs text-slate-500">
          Admin sẽ thêm lịch casting và phân công thí sinh để Ban Giám Khảo chấm
          điểm tại đây.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Chuyển đổi giữa Ngôi sao bí ẩn và Vũ điệu Giáng Sinh */}
      {(hiddenStarCount > 0 || danceCount > 0) && (
        <div className="flex flex-wrap gap-2">
          {hiddenStarCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setEventFilter("ngoi_sao_bi_an");
                const first = allAssignedCastings.find(
                  (c) => (c.event_type ?? "ngoi_sao_bi_an") === "ngoi_sao_bi_an"
                );
                if (first) loadScoreIntoForm(first.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                effectiveEventFilter === "ngoi_sao_bi_an"
                  ? "bg-[#1f7a4c] text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ngôi sao bí ẩn ({hiddenStarCount})</span>
            </button>
          )}
          {danceCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setEventFilter("vu_dieu_giang_sinh");
                const first = allAssignedCastings.find(
                  (c) => c.event_type === "vu_dieu_giang_sinh"
                );
                if (first) loadScoreIntoForm(first.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                effectiveEventFilter === "vu_dieu_giang_sinh"
                  ? "bg-[#c93b3b] text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-red-50"
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              <span>Vũ điệu Giáng Sinh ({danceCount})</span>
            </button>
          )}
        </div>
      )}

      {/* Chọn nhân vật / thí sinh cần chấm */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#165b38]">
          <ClipboardCheck className="h-4 w-4 text-[#c93b3b]" />
          <span>
            {effectiveEventFilter === "vu_dieu_giang_sinh"
              ? `Chọn tiết mục Vũ điệu Giáng Sinh cần chấm (${myScopedScores.length}/${assignedCastings.length} đã chấm)`
              : `Chọn nhân vật / thí sinh cần chấm (${myScopedScores.length}/${assignedCastings.length} đã chấm)`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {assignedCastings.map((c) => {
            const scored = myScores.find((s) => s.casting_id === c.id);
            const isActive = activeCasting?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => loadScoreIntoForm(c.id)}
                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                  isActive
                    ? "border-[#1f7a4c] bg-[#eff8f3] ring-1 ring-[#1f7a4c]/20"
                    : "border-slate-200 bg-white hover:border-emerald-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    {c.character_code}
                    {c.stage_name ? ` • ${c.stage_name}` : ""}
                  </span>
                  {scored ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-[#165b38]">
                      {Number(scored.total_score)}/100
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      Chưa chấm
                    </span>
                  )}
                </div>
                {!c.hide_real_identity && c.real_name && (
                  <div className="mt-0.5 text-xs text-slate-600">
                    {c.real_name}
                    {c.department ? ` (${c.department})` : ""}
                  </div>
                )}
                <div className="mt-1 text-[11px] text-slate-500">
                  {c.talent_type ?? "Tài năng"}{" "}
                  {c.casting_time ? `• ${c.casting_time}` : ""}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Phiếu chấm điểm theo Phụ lục 01 */}
      {activeCasting && (
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm"
        >
          <div className="border-b border-emerald-100 bg-[#f6fbf8] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <div className="font-bold text-sm text-[#165b38]">
                PHIẾU CHẤM BIỂU DIỄN — Mã nhân vật:{" "}
                <span className="text-[#c93b3b]">
                  {activeCasting.character_code}
                </span>
                {activeCasting.stage_name
                  ? ` (${activeCasting.stage_name})`
                  : ""}
              </div>
              <div className="text-slate-600">
                Tên BGK: <strong>{judgeFullName}</strong> • Ngày chấm:{" "}
                <strong>{new Date().toLocaleDateString("vi-VN")}</strong>
              </div>
            </div>
            {existingMyScore && (
              <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-[#165b38]">
                Đang chỉnh sửa phiếu đã chấm
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#165b38] text-white">
                  <th className="px-4 py-2.5 font-semibold">Nội dung</th>
                  <th className="px-4 py-2.5 font-semibold text-center w-28">
                    Điểm tối đa
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-center w-32">
                    Điểm chấm
                  </th>
                  <th className="px-4 py-2.5 font-semibold">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    Kỹ năng và chất lượng biểu diễn
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-700">
                    35
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      max={35}
                      step="0.5"
                      value={scoreSkill}
                      onChange={(e) => setScoreSkill(e.target.value)}
                      placeholder="0 - 35"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-center text-sm font-bold outline-none focus:border-[#1f7a4c]"
                      required
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={noteSkill}
                      onChange={(e) => setNoteSkill(e.target.value)}
                      placeholder="Ghi chú..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1f7a4c]"
                    />
                  </td>
                </tr>

                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    Sáng tạo và bất ngờ
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-700">
                    25
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step="0.5"
                      value={scoreCreativity}
                      onChange={(e) => setScoreCreativity(e.target.value)}
                      placeholder="0 - 25"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-center text-sm font-bold outline-none focus:border-[#1f7a4c]"
                      required
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={noteCreativity}
                      onChange={(e) => setNoteCreativity(e.target.value)}
                      placeholder="Ghi chú..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1f7a4c]"
                    />
                  </td>
                </tr>

                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    Làm chủ sân khấu
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-700">
                    25
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step="0.5"
                      value={scoreStage}
                      onChange={(e) => setScoreStage(e.target.value)}
                      placeholder="0 - 25"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-center text-sm font-bold outline-none focus:border-[#1f7a4c]"
                      required
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={noteStage}
                      onChange={(e) => setNoteStage(e.target.value)}
                      placeholder="Ghi chú..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1f7a4c]"
                    />
                  </td>
                </tr>

                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    Chuẩn bị và phối hợp
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-slate-700">
                    15
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step="0.5"
                      value={scorePrep}
                      onChange={(e) => setScorePrep(e.target.value)}
                      placeholder="0 - 15"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-center text-sm font-bold outline-none focus:border-[#1f7a4c]"
                      required
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={notePrep}
                      onChange={(e) => setNotePrep(e.target.value)}
                      placeholder="Ghi chú..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#1f7a4c]"
                    />
                  </td>
                </tr>

                <tr className="bg-[#eaf4ee] font-extrabold text-[#165b38]">
                  <td className="px-4 py-3">TỔNG</td>
                  <td className="px-4 py-3 text-center">100</td>
                  <td className="px-4 py-3 text-center text-base text-[#c93b3b]">
                    {totalScore}
                  </td>
                  <td className="px-4 py-3 text-xs font-normal text-slate-600">
                    Tự động tính tổng 4 tiêu chí
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Nhận xét ngắn của Ban Giám Khảo
              </label>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Nhập nhận xét ngắn về tiết mục..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#1f7a4c]"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-[#165b38]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1f7a4c] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#165b38] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {saving
                    ? "Đang lưu..."
                    : existingMyScore
                      ? "Cập nhật điểm"
                      : "Lưu phiếu chấm điểm"}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Lịch sử đánh giá của chính BGK này */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#1f7a4c]" />
          <h3 className="text-sm font-bold text-slate-900">
            Lịch sử đánh giá của {judgeFullName} ({myScores.length})
          </h3>
        </div>

        {myScores.length === 0 ? (
          <p className="text-xs text-slate-500">
            Bạn chưa chấm điểm tiết mục nào.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {myScores.map((s) => {
              const casting = castings.find((c) => c.id === s.casting_id);
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {casting?.character_code ?? "Nhân vật"}
                      {casting?.stage_name ? ` • ${casting.stage_name}` : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#1f7a4c] px-2 py-0.5 font-extrabold text-white">
                        {Number(s.total_score)} / 100
                      </span>
                      <button
                        type="button"
                        onClick={() => loadScoreIntoForm(s.casting_id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Sửa</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Kỹ năng: <strong>{Number(s.score_skill)}</strong>/35 • Sáng
                    tạo: <strong>{Number(s.score_creativity)}</strong>/25 • Sân
                    khấu: <strong>{Number(s.score_stage)}</strong>/25 • Chuẩn
                    bị: <strong>{Number(s.score_prep)}</strong>/15
                  </div>
                  {s.comment && (
                    <p className="italic text-slate-600">
                      &ldquo;{s.comment}&rdquo;
                    </p>
                  )}
                  <div className="text-[10px] text-slate-400">
                    Chấm lúc: {new Date(s.scored_at).toLocaleString("vi-VN")}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
