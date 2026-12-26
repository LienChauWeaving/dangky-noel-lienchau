"use client";

import { CSSProperties, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  JUDGE_CRITERIA,
  JudgeScore,
  JudgeState,
  VOTE_ACTS,
  VOTE_TITLE,
  VoteAct,
  VoteError,
  fetchJudgeState,
  saveJudgeScore,
  startPolling,
} from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { phudu } from "./font";
import { BAND_IMAGE } from "./knit";
import styles from "./voting.module.css";

const CODE_KEY = "lienchau_judge_code";

/** Bàn phím điện thoại tiếng Việt cho dấu phẩy; null nếu trống hoặc không phải số. */
function parseScore(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(clean) ? Math.round(Number(clean) * 100) / 100 : null;
}

function ActScoreCard({
  act,
  saved,
  onSave,
}: {
  act: VoteAct;
  saved: JudgeScore | undefined;
  onSave: (score: JudgeScore) => Promise<void>;
}) {
  // Chỉ giữ ô giám khảo đang sửa; ô khác lấy theo điểm đã lưu
  const [draft, setDraft] = useState<Partial<Record<keyof JudgeScore, string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = (key: keyof JudgeScore) => draft[key] ?? saved?.[key]?.toString() ?? "";
  const values = JUDGE_CRITERIA.map((c) => ({ ...c, value: parseScore(text(c.key)) }));
  const total = values.reduce((sum, c) => sum + (c.value ?? 0), 0);
  const changed = values.some((c) => c.value !== (saved?.[c.key] ?? null) || (!saved && text(c.key)));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = values.find((c) => c.value === null || c.value > c.max);
    if (bad) {
      setError(`${bad.label}: nhập điểm từ 0 đến ${bad.max}.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(Object.fromEntries(values.map((c) => [c.key, c.value])) as unknown as JudgeScore);
      setDraft({});
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles.sheet} aria-label={act.name}>
      <div className={styles.sheetHead}>
        <ActPatch n={act.id} />
        <div>
          <p className={styles.kind}>{act.kind}</p>
          <h2>{act.name}</h2>
          <p className={styles.by}>{act.by}</p>
        </div>
      </div>
      {values.map((c) => {
        const over = c.value !== null && c.value > c.max;
        return (
          <label key={c.key} className={styles.criterion}>
            <span>{c.label}</span>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={text(c.key)}
              disabled={busy}
              aria-invalid={over}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const next = e.target.value;
                setDraft((d) => ({ ...d, [c.key]: next }));
                setError(null);
              }}
            />
            <span className={styles.max}>/ {c.max}</span>
          </label>
        );
      })}
      <div className={styles.sheetFoot}>
        <p>
          Tổng <b>{judgeTotalText(total)}</b> / 100
        </p>
        <button className={styles.btn} disabled={busy || !changed}>
          {busy ? "Đang lưu…" : changed ? (saved ? "Lưu thay đổi" : "Lưu điểm") : saved ? "Đã lưu" : "Lưu điểm"}
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.sheetErr}>
          {error}
        </p>
      )}
    </form>
  );
}

const judgeTotalText = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

export function JudgePageClient() {
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [state, setState] = useState<JudgeState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const version = useRef(0);

  const forget = useCallback(() => {
    localStorage.removeItem(CODE_KEY);
    setCode(null);
    setState(null);
  }, []);

  useEffect(() => setCode(localStorage.getItem(CODE_KEY)), []);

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
        setError((e as Error).message);
        if (e instanceof VoteError && e.kind === "wrong_code") forget();
      }
    }, 10000);
  }, [code, forget]);

  const login = async (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    setBusy(true);
    setError(null);
    try {
      setState(await fetchJudgeState(value));
      localStorage.setItem(CODE_KEY, value);
      setCode(value);
      setInput("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async (act: number, score: JudgeScore) => {
    version.current++;
    try {
      setState(await saveJudgeScore(code!, state!.round, act, score));
    } finally {
      version.current++;
    }
  };

  const done = state ? Object.keys(state.scores).length : 0;

  return (
    <div className={`${styles.page} ${phudu.variable}`}>
      <div
        className={styles.band}
        style={{ "--band-h": "76px", backgroundImage: BAND_IMAGE } as CSSProperties}
      />
      <main className={`${styles.vote} ${styles.judge}`}>
        <header>
          <h1>{VOTE_TITLE}</h1>
          <p className={styles.lead}>Ban giám khảo chấm điểm</p>
          {state && (
            <p>
              {state.name}. Đã chấm {done}/{VOTE_ACTS.length} tiết mục.{" "}
              <button type="button" className={styles.link} onClick={forget}>
                Đăng xuất
              </button>
            </p>
          )}
        </header>
        {error && (
          <p role="alert" className={styles.notice}>
            {error}
          </p>
        )}
        {!code && (
          <form onSubmit={login} className={styles.sheet}>
            <label className={styles.code}>
              <span>Mã giám khảo</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                required
              />
            </label>
            <p className={styles.by}>Mỗi giám khảo có một mã riêng gồm 8 chữ số do ban tổ chức cung cấp.</p>
            <button className={styles.btn} disabled={busy}>
              {busy ? "Đang kiểm tra…" : "Vào chấm điểm"}
            </button>
          </form>
        )}
        {code && !state && !error && <p>Đang tải…</p>}
        {code &&
          state &&
          VOTE_ACTS.map((act) => (
            // Lượt mới thì bỏ cả điểm đang nhập dở
            <ActScoreCard
              key={`${state.round}-${act.id}`}
              act={act}
              saved={state.scores[act.id]}
              onSave={(score) => save(act.id, score)}
            />
          ))}
      </main>
    </div>
  );
}
