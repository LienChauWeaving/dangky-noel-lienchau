"use client";

import { CSSProperties, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  JUDGE_CRITERIA,
  JudgeScore,
  JudgeState,
  VOTE_ACTS,
  VOTE_TITLE,
  VoteError,
  fetchJudgeState,
  judgeTotal,
  saveJudgeScore,
  startPolling,
} from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { phudu } from "./font";
import { BAND_IMAGE } from "./knit";
import { Snowfall } from "./StageScene";
import styles from "./voting.module.css";

type Criterion = keyof JudgeScore;
type Draft = Partial<Record<Criterion, string>>;

/** Bàn phím điện thoại tiếng Việt cho dấu phẩy; null nếu trống hoặc không phải số. */
function parseScore(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(clean) ? Math.round(Number(clean) * 100) / 100 : null;
}

const formatScore = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

function ScoreBoard({
  state,
  onSave,
}: {
  state: JudgeState;
  onSave: (act: number, score: JudgeScore) => Promise<void>;
}) {
  const [current, setCurrent] = useState(
    () => (VOTE_ACTS.find((a) => !state.scores[a.id]) ?? VOTE_ACTS[0]).id
  );
  // Điểm đang nhập của từng tiết mục, giữ nguyên khi chuyển qua lại
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textOf = (id: number, key: Criterion) => {
    const saved = state.scores[id]?.[key];
    return drafts[id]?.[key] ?? (saved === undefined ? "" : formatScore(saved));
  };
  const isChanged = (id: number) =>
    JUDGE_CRITERIA.some(({ key }) => {
      const text = drafts[id]?.[key];
      return text !== undefined && parseScore(text) !== (state.scores[id]?.[key] ?? null);
    });

  const act = VOTE_ACTS.find((a) => a.id === current)!;
  const saved = state.scores[current];
  const changed = isChanged(current);
  const values = JUDGE_CRITERIA.map((c) => ({ ...c, value: parseScore(textOf(current, c.key)) }));
  const total = values.reduce((sum, c) => sum + (c.value ?? 0), 0);
  const isBad = (c: { value: number | null; max: number }) => c.value === null || c.value > c.max;

  // Tiết mục chưa chấm kế tiếp, hết danh sách thì quay lại từ đầu
  const at = VOTE_ACTS.indexOf(act);
  const next = [...VOTE_ACTS.slice(at + 1), ...VOTE_ACTS.slice(0, at)].find((a) => !state.scores[a.id]);

  const edit = (key: Criterion, text: string) => {
    setDrafts((d) => ({ ...d, [current]: { ...d[current], [key]: text } }));
    setError(null);
  };
  const go = (id: number) => {
    setCurrent(id);
    setError(null);
    window.scrollTo({ top: 0 });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saved && !changed) {
      if (next) go(next.id);
      return;
    }
    const bad = values.find(isBad);
    if (bad) {
      setError(
        bad.value === null ? `Chưa chấm: ${bad.label}.` : `${bad.label}: tối đa ${bad.max} điểm.`
      );
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(current, Object.fromEntries(values.map((c) => [c.key, c.value])) as JudgeScore);
      setDrafts((d) => ({ ...d, [current]: {} }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <nav className={styles.tabs} aria-label="Các tiết mục">
        {VOTE_ACTS.map((a) => {
          const score = state.scores[a.id];
          return (
            <button
              key={a.id}
              type="button"
              className={styles.tab}
              aria-current={a.id === current}
              aria-label={`Tiết mục số ${a.id}, ${score ? `đã chấm ${formatScore(judgeTotal(score))} điểm` : "chưa chấm"}`}
              disabled={busy}
              onClick={() => go(a.id)}
            >
              <ActPatch n={a.id} />
              <span className={score ? styles.tabDone : undefined}>
                {isChanged(a.id) ? "Chưa lưu" : score ? formatScore(judgeTotal(score)) : "–"}
              </span>
            </button>
          );
        })}
      </nav>

      <section key={current} className={styles.sheet}>
        <p className={styles.kind}>{act.kind}</p>
        <h2>{act.name}</h2>
        <p className={styles.by}>{act.by}</p>
        {values.map((c) => {
          const over = c.value !== null && c.value > c.max;
          const level = Math.min(c.value ?? 0, c.max);
          const nudge = (by: number) =>
            edit(c.key, formatScore(Math.min(c.max, Math.max(0, level + by))));
          return (
            <fieldset key={c.key} className={styles.criterion} disabled={busy}>
              <legend>{c.label}</legend>
              <div className={styles.stepper}>
                <button type="button" aria-label={`Giảm 1 điểm ${c.label}`} onClick={() => nudge(-1)}>
                  −
                </button>
                <p>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="–"
                    aria-label={c.label}
                    aria-invalid={over || (error !== null && c.value === null)}
                    value={textOf(current, c.key)}
                    onFocus={(e) => e.currentTarget.select()}
                    onChange={(e) => edit(c.key, e.target.value)}
                  />
                  <span>/ {c.max}</span>
                </p>
                <button type="button" aria-label={`Tăng 1 điểm ${c.label}`} onClick={() => nudge(1)}>
                  +
                </button>
              </div>
              <input
                type="range"
                className={styles.slider}
                min={0}
                max={c.max}
                step={0.5}
                value={level}
                aria-label={`Thanh kéo ${c.label}`}
                style={{ "--level": `${(level / c.max) * 100}%` } as CSSProperties}
                onChange={(e) => edit(c.key, formatScore(Number(e.target.value)))}
              />
            </fieldset>
          );
        })}
      </section>

      <div className={styles.scoreDock}>
        {error && <p role="alert">{error}</p>}
        <div>
          <p className={styles.total}>
            <b>{formatScore(total)}</b> / 100
          </p>
          {saved && !changed && !next ? (
            <p role="status">Đã chấm xong cả {VOTE_ACTS.length} tiết mục</p>
          ) : (
            <button className={styles.btn} disabled={busy}>
              {busy
                ? "Đang lưu…"
                : saved && !changed
                  ? `Chấm tiếp số ${next!.id}`
                  : saved
                    ? "Lưu thay đổi"
                    : "Lưu điểm"}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

export function JudgePageClient({ code }: { code: string | null }) {
  const [state, setState] = useState<JudgeState | null>(null);
  const [error, setError] = useState<string | null>(
    code ? null : "Hãy mở link riêng mà ban tổ chức đã gửi cho bạn."
  );
  const version = useRef(0);

  // Hỏi lại định kỳ để biết khi ban tổ chức bắt đầu lượt mới
  useEffect(() => {
    if (!code) return;
    return startPolling(async () => {
      const v = version.current;
      try {
        const next = await fetchJudgeState(code);
        if (v !== version.current) return;
        setState(next);
        setError(null);
      } catch (e) {
        if (v !== version.current) return;
        setError(
          e instanceof VoteError && e.kind === "wrong_code"
            ? "Link không đúng. Hãy mở lại link ban tổ chức đã gửi cho bạn."
            : (e as Error).message
        );
      }
    }, 10000);
  }, [code]);

  const round = state?.round;
  const save = useCallback(
    async (act: number, score: JudgeScore) => {
      version.current++;
      try {
        setState(await saveJudgeScore(code!, round!, act, score));
        setError(null);
      } finally {
        version.current++;
      }
    },
    [code, round]
  );

  return (
    <div className={`${styles.page} ${styles.judge} ${phudu.variable}`}>
      <Snowfall count={24} />
      <div
        className={styles.band}
        style={{ "--band-h": "64px", backgroundImage: BAND_IMAGE } as CSSProperties}
      />
      <main>
        <header>
          <h1>{VOTE_TITLE}</h1>
          <p>{state ? `Giám khảo ${state.name}` : "Ban giám khảo chấm điểm"}</p>
          {state?.title && <p className={styles.jobTitle}>{state.title}</p>}
        </header>
        {error && (
          <p role="alert" className={styles.notice}>
            {error}
          </p>
        )}
        {!state && !error && <p>Đang tải…</p>}
        {/* Lượt mới thì bỏ cả điểm đang nhập dở */}
        {state && <ScoreBoard key={state.round} state={state} onSave={save} />}
      </main>
    </div>
  );
}
