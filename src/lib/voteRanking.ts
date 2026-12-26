import { JudgeResult, LAST_RANK, VOTE_ACTS, VoteAct, judgeTotal } from "./voting";

export interface RankedAct {
  act: VoteAct;
  rank: number;
  votes: number;
  /** Trung bình của các giám khảo đã chấm; null nếu chưa ai chấm */
  average: number | null;
  audiencePoints: number;
  judgePoints: number;
  total: number;
}

/** Cao nhất 5 điểm, thấp nhất 1 điểm; bằng nhau thì cùng nhận mức cao hơn. Chưa có số liệu: 0. */
function rankPoints(values: (number | null)[]): number[] {
  return values.map((v) =>
    v === null ? 0 : values.length - values.filter((other) => other !== null && other > v).length
  );
}

/**
 * Tổng = điểm hạng khán giả + điểm hạng giám khảo.
 * Bằng tổng thì điểm hạng giám khảo cao hơn đứng trên; vẫn bằng thì đồng hạng.
 * Các giải khuyến khích đều là hạng 4, tiết mục cao điểm hơn vẫn xếp trên.
 */
export function rankActs(counts: Record<string, number> | null, judges: JudgeResult[]): RankedAct[] {
  const votes = VOTE_ACTS.map((a) => counts?.[a.id] ?? 0);
  const averages = VOTE_ACTS.map((a) => {
    const scores = judges.flatMap((j) => j.scores[a.id] ?? []);
    if (!scores.length) return null;
    // Làm tròn để sai số cộng số lẻ không phá thế bằng điểm
    return Math.round((scores.reduce((sum, s) => sum + judgeTotal(s), 0) / scores.length) * 1e4) / 1e4;
  });
  const audience = rankPoints(votes.some((v) => v > 0) ? votes : votes.map(() => null));
  const judge = rankPoints(averages);

  const rows = VOTE_ACTS.map((act, i) => ({
    act,
    votes: votes[i],
    average: averages[i],
    audiencePoints: audience[i],
    judgePoints: judge[i],
    total: audience[i] + judge[i],
  }));
  const compare = (a: (typeof rows)[number], b: (typeof rows)[number]) =>
    b.total - a.total || b.judgePoints - a.judgePoints;
  return rows
    .map((row) => ({ ...row, rank: 1 + rows.filter((other) => compare(other, row) < 0).length }))
    .sort((a, b) => a.rank - b.rank || a.act.id - b.act.id)
    .map((row) => ({ ...row, rank: Math.min(row.rank, LAST_RANK) }));
}
