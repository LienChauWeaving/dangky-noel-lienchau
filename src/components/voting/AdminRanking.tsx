import { VOTE_ACTS, VoteAdminState, prizeOf } from "@/lib/voting";
import { rankActs } from "@/lib/voteRanking";

const fmt = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

/** Những việc còn thiếu khiến thứ hạng còn có thể thay đổi. */
export function pendingReasons(state: VoteAdminState): string[] {
  const reasons: string[] = [];
  if (state.phase === "waiting") reasons.push("Khán giả chưa bình chọn.");
  else if (state.phase === "open") reasons.push("Bình chọn đang mở.");
  else if (!state.total) reasons.push("Chưa có phiếu khán giả nào.");
  if (!state.judges?.length) reasons.push("Chưa có giám khảo.");
  for (const j of state.judges ?? []) {
    const missing = VOTE_ACTS.filter((a) => !j.scores[a.id]).map((a) => a.id);
    if (missing.length) reasons.push(`${j.name} chưa chấm tiết mục số ${missing.join(", ")}.`);
  }
  return reasons;
}

/** Bảng xếp hạng chung cuộc, chỉ hiện ở trang quản trị. */
export function AdminRanking({ state }: { state: VoteAdminState }) {
  const reasons = pendingReasons(state);
  const hasData = state.total > 0 || state.judges?.some((j) => Object.keys(j.scores).length > 0);

  return (
    <>
      <h3 className="text-lg font-bold text-slate-900">
        {reasons.length ? "Kết quả tạm tính" : "Kết quả chung cuộc"}
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        Khán giả và giám khảo đều xếp từ cao đến thấp, nhận 5 đến 1 điểm rồi cộng lại. Bằng tổng thì tiết mục được
        giám khảo xếp cao hơn đứng trên.
      </p>
      {reasons.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-semibold">Thứ hạng còn có thể thay đổi:</p>
          <ul className="mt-1 list-disc pl-5">
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {hasData && (
        <table className="mt-4 w-full text-sm tabular-nums">
          <thead className="text-slate-600">
            <tr className="border-b border-slate-300 align-bottom">
              <th className="py-2 pr-2 text-left font-medium">Hạng</th>
              <th className="py-2 pr-2 text-left font-medium">Tiết mục</th>
              <th className="px-1 py-2 text-right font-medium">Khán giả</th>
              <th className="px-1 py-2 text-right font-medium">Giám khảo</th>
              <th className="py-2 pl-1 text-right font-medium">Tổng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rankActs(state.counts, state.judges ?? []).map((r) => (
              <tr key={r.act.id} className={`align-top ${r.rank === 1 ? "bg-amber-50" : ""}`}>
                <td className="py-3 pl-2 pr-2 text-xl font-bold leading-6 text-[#165b38]">{r.rank}</td>
                <td className="py-3 pr-2">
                  <p className="font-semibold text-slate-900">{r.act.name}</p>
                  <p className="text-slate-600">Số {r.act.id}</p>
                  <p className="font-medium text-[#165b38]">
                    {prizeOf(r.rank).title}: {prizeOf(r.rank).name}
                  </p>
                </td>
                <td className="px-1 py-3 text-right">
                  <p className="font-semibold text-slate-900">{r.audiencePoints}</p>
                  <p className="whitespace-nowrap text-slate-600">{r.votes} phiếu</p>
                </td>
                <td className="px-1 py-3 text-right">
                  <p className="font-semibold text-slate-900">{r.judgePoints}</p>
                  <p className="whitespace-nowrap text-slate-600">
                    {r.average === null ? "Chưa có" : `TB ${fmt(r.average)}`}
                  </p>
                </td>
                <td className="py-3 pl-1 pr-2 text-right text-xl font-bold leading-6 text-slate-900">{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
