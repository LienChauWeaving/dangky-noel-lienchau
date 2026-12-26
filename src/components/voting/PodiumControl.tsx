import { useEffect, useState } from "react";
import { PodiumEntry, VOTE_ACTS, VoteAdminState, prizeOf } from "@/lib/voting";
import { rankActs } from "@/lib/voteRanking";

/** Chờ hiệu ứng trên màn hình lớn chạy xong; cũng chặn bấm đúp mở luôn hai giải. */
const HOLD_MS = 4000;

const nameOf = (id: number) => VOTE_ACTS.find((a) => a.id === id)?.name;

/** Điều khiển bục công bố trên màn hình lớn, từng giải một từ thấp lên cao. */
export function PodiumControl({
  state,
  complete,
  busy,
  primary,
  plain,
  onStep,
}: {
  state: VoteAdminState;
  /** Đã đủ phiếu và điểm của mọi giám khảo */
  complete: boolean;
  busy: boolean;
  primary: string;
  plain: string;
  /** step null: tắt bục. ranking: chốt thứ hạng, chỉ gửi khi bắt đầu. */
  onStep: (step: number | null, ranking?: PodiumEntry[]) => Promise<boolean>;
}) {
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (!hold) return;
    const timer = setTimeout(() => setHold(false), HOLD_MS);
    return () => clearTimeout(timer);
  }, [hold]);

  if (state.podiumRanking === undefined) {
    return (
      <p role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
        Chưa bật công bố trên màn hình lớn. Hãy chạy lại file migration_binh_chon.sql trong Supabase.
      </p>
    );
  }

  // Từ hạng thấp lên, đúng thứ tự công bố
  const live = rankActs(state.counts, state.judges ?? [])
    .map((r) => ({ act: r.act.id, rank: r.rank }))
    .reverse();
  const fixed = state.podiumRanking;

  if (!fixed) {
    const ready = state.phase === "closed" && state.total > 0;
    return (
      <div className="mt-5 border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-600">
          {ready
            ? "Màn hình lớn sẽ hiện bục 5 bậc còn trống, sau đó bạn bấm công bố từng giải, từ Khuyến khích đến Giải Nhất."
            : "Đóng bình chọn và có phiếu khán giả thì mới công bố được trên màn hình lớn."}
        </p>
        <button type="button" className={`${primary} mt-3`} disabled={busy || !ready} onClick={() => onStep(0, live)}>
          {ready && !complete ? "Chưa đủ điểm, vẫn hiện bục công bố" : "Hiện bục công bố"}
        </button>
      </div>
    );
  }

  const step = state.podium?.length ?? 0;
  // Các tiết mục cùng giải lên bục cùng một lúc
  const samePrize = (a: PodiumEntry, b: PodiumEntry) => prizeOf(a.rank) === prizeOf(b.rank);
  const next = fixed.slice(step).filter((f) => samePrize(f, fixed[step]));
  const last = fixed.slice(0, step).filter((f) => samePrize(f, fixed[step - 1]));
  const moved = live.some((r) => {
    const old = fixed.find((f) => f.act === r.act);
    return !old || prizeOf(old.rank) !== prizeOf(r.rank);
  });

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <p className="text-sm text-slate-600">
        {next.length > 0
          ? `Màn hình lớn đang hiện bục, đã công bố ${step}/${fixed.length} tiết mục. Thứ hạng đã chốt lúc hiện bục.`
          : "Đã công bố đủ các giải trên màn hình lớn."}
      </p>
      {moved && (
        <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
          Điểm đã thay đổi sau khi chốt nên bảng trên khác với bục. Muốn dùng điểm mới thì tắt bục rồi hiện lại.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2.5">
        {next.length > 0 && (
          <button
            type="button"
            className={primary}
            disabled={busy || hold}
            onClick={() => {
              setHold(true);
              onStep(step + next.length);
            }}
          >
            Công bố {next.length > 1 && `${next.length} `}
            {prizeOf(next[0].rank).title}: {next.map((f) => nameOf(f.act)).join(" và ")}
          </button>
        )}
        {step > 0 && (
          <button type="button" className={plain} disabled={busy} onClick={() => onStep(step - last.length)}>
            Lùi một bước
          </button>
        )}
        <button type="button" className={plain} disabled={busy} onClick={() => onStep(null)}>
          Tắt bục, hiện lại mã QR
        </button>
      </div>
    </div>
  );
}
