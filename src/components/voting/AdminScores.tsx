import { JUDGE_CRITERIA, JudgeResult, VOTE_ACTS, VoteState, judgeTotal, votePercent } from "@/lib/voting";

const fmt = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

/** Điểm giám khảo (trung bình) và phiếu khán giả của từng tiết mục. */
export function AdminScores({ state, judges }: { state: VoteState; judges: JudgeResult[] }) {
  return (
    <ul className="mt-3 divide-y divide-slate-200 text-sm">
      {VOTE_ACTS.map((act) => {
        const votes = state.counts?.[act.id] ?? 0;
        const scored = judges.filter((j) => j.scores[act.id]);
        const average =
          scored.reduce((sum, j) => sum + judgeTotal(j.scores[act.id]), 0) / (scored.length || 1);
        return (
          <li key={act.id} className="py-3">
            <div className="flex gap-3">
              <span className="w-4 shrink-0 font-bold text-[#165b38]">{act.id}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{act.name}</p>
                <p className="text-slate-600">{act.by}</p>
                <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-600">Giám khảo</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">
                      {scored.length ? `${fmt(average)} / 100` : "Chưa có điểm"}
                      <span className="font-normal text-slate-600">
                        {" "}
                        ({scored.length}/{judges.length} giám khảo)
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-600">Khán giả</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">
                      {votes} phiếu ({votePercent(votes, state.total)}%)
                    </dd>
                  </div>
                </dl>
                {scored.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer font-semibold text-[#165b38]">Xem điểm từng giám khảo</summary>
                    <div className="mt-2 space-y-3">
                      {scored.map((j) => (
                        <div key={j.name}>
                          <p className="flex justify-between gap-3 font-semibold text-slate-900">
                            {j.name}
                            <span className="tabular-nums">{fmt(judgeTotal(j.scores[act.id]))}</span>
                          </p>
                          {JUDGE_CRITERIA.map((c) => (
                            <p key={c.key} className="flex justify-between gap-3 text-slate-600">
                              {c.label}
                              <span className="shrink-0 tabular-nums">
                                {fmt(j.scores[act.id][c.key])} / {c.max}
                              </span>
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
