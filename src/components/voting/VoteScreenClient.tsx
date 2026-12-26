"use client";

import { CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import {
  VOTE_ACTS,
  VOTE_EVENT,
  VOTE_TITLE,
  VoteState,
  fetchVoteState,
  startPolling,
  votePercent,
} from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { phudu } from "./font";
import { BAND_IMAGE, BAR_TEXTURE } from "./knit";
import styles from "./voting.module.css";

const REVEAL_DELAY_MS = 700;
const REVEAL_MS = 9000;
const SORT_DELAY_MS = 800;
const SORT_MS = 1600;

// Mũi len rơi khi có tiết mục thắng. Tính từ chỉ số để vị trí luôn cố định.
const CONFETTI = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 56.98) % 100}%`,
  width: `${0.9 + ((i * 7) % 5) * 0.2}em`,
  color: ["#eeb33f", "#f8efdf", "#2f8a68"][i % 3],
  animationDelay: `${(((i * 75.48) % 100) * 3) / 100}s`,
  animationDuration: `${3.5 + ((i * 13) % 10) / 4}s`,
}));

export function VoteScreenClient() {
  const [state, setState] = useState<VoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voteUrl, setVoteUrl] = useState("");
  // Lần công bố thứ mấy kể từ khi mở trang; 0 là chưa chạy hiệu ứng lần nào
  const [run, setRun] = useState(0);
  // 0 → 1: vạch chung mà các thanh cùng chạy theo, thanh nào đủ phiếu thì dừng
  const [sweep, setSweep] = useState(1);
  // Trình tự công bố: thanh chạy → xếp hạng → mừng tiết mục thắng
  const [stage, setStage] = useState<"running" | "sorting" | "done">("done");
  const rows = useRef<HTMLOListElement>(null);
  const layout = useRef<{ order: string | null; tops: Map<string, number> }>({
    order: null,
    tops: new Map(),
  });
  const wasRevealed = useRef<boolean | null>(null);

  useEffect(() => {
    setVoteUrl(`${window.location.origin}/binh-chon`);
    return startPolling(async () => {
      try {
        const next = await fetchVoteState(null);
        // Tải lại trang sau khi đã công bố thì hiện luôn kết quả, không chạy lại
        if (next.revealed && wasRevealed.current === false && next.total > 0) {
          setSweep(0);
          setStage("running");
          setRun((r) => r + 1);
        }
        wasRevealed.current = next.revealed;
        setState(next);
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    }, 2000);
  }, []);

  useEffect(() => {
    if (!run) return;
    let frame = 0;
    let start: number | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const step = (now: number) => {
      start ??= now + REVEAL_DELAY_MS;
      const t = Math.min(1, Math.max(0, (now - start) / REVEAL_MS));
      setSweep(1 - (1 - t) ** 2); // chậm dần về cuối, lúc chỉ còn các tiết mục dẫn đầu
      if (t < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      timers.push(
        setTimeout(() => setStage("sorting"), SORT_DELAY_MS),
        setTimeout(() => setStage("done"), SORT_DELAY_MS + SORT_MS)
      );
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [run]);

  const qrSvg = useMemo(() => {
    if (!voteUrl) return "";
    const qr = qrcode(0, "M");
    qr.addData(voteUrl);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }, [voteUrl]);

  const counts = state?.counts ?? null;
  const max = counts ? Math.max(...Object.values(counts)) : 0;
  const revealing = counts !== null && stage !== "done";
  const hasWinner = counts !== null && !revealing && state?.phase === "closed" && max > 0;
  // Bằng phiếu thì giữ thứ tự số ban đầu
  const acts =
    counts && stage !== "running"
      ? [...VOTE_ACTS].sort((a, b) => counts[b.id] - counts[a.id])
      : VOTE_ACTS;
  const order = counts ? acts.map((a) => a.id).join() : null;

  // Khi thứ hạng đổi, cho từng dòng trượt từ chỗ cũ sang chỗ mới
  useLayoutEffect(() => {
    const prev = layout.current;
    const tops = new Map<string, number>();
    const slide =
      prev.order !== null &&
      order !== null &&
      prev.order !== order &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const li of Array.from(rows.current?.children ?? []) as HTMLElement[]) {
      const id = li.dataset.act!;
      tops.set(id, li.offsetTop);
      const dy = (prev.tops.get(id) ?? li.offsetTop) - li.offsetTop;
      if (slide && dy) {
        li.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: "none" }],
          { duration: SORT_MS, easing: "cubic-bezier(.65,0,.25,1)" }
        );
      }
    }
    layout.current = { order, tops };
  });

  const status = !state
    ? "Đang tải…"
    : revealing
      ? "Đang công bố kết quả…"
      : state.phase === "waiting"
        ? "Sắp mở bình chọn"
        : state.phase === "open"
          ? `Quét mã để bình chọn. Đã có ${state.total} phiếu.`
          : `Bình chọn đã đóng với ${state.total} phiếu.`;

  return (
    <div className={`${styles.page} ${styles.stage} ${phudu.variable}`}>
      <div
        className={styles.band}
        style={{ "--band-h": "clamp(70px, 13vh, 150px)", backgroundImage: BAND_IMAGE } as CSSProperties}
      />
      <main>
        <div>
          <h1>{VOTE_TITLE}</h1>
          <p className={styles.sub}>{VOTE_EVENT}</p>
          {state?.phase !== "closed" && voteUrl && (
            <>
              <div className={styles.qr} dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <p className={styles.link}>{voteUrl.replace(/^https?:\/\//, "")}</p>
            </>
          )}
          <p className={styles.status} role="status">
            {error ?? status}
          </p>
        </div>
        <ol ref={rows} className={styles.rows}>
          {acts.map((act) => {
            const n = counts?.[act.id] ?? 0;
            const shown = Math.min(n, sweep * max);
            const win = hasWinner && n === max;
            return (
              <li key={act.id} data-act={act.id} className={`${styles.row} ${win ? styles.win : ""}`}>
                <ActPatch n={act.id} />
                <div>
                  <h2>{act.name}</h2>
                  <p className={styles.by}>{act.by}</p>
                  {counts && (
                    <div className={styles.meter}>
                      <div
                        className={`${styles.bar} ${stage === "running" ? styles.running : ""}`}
                        style={{ width: max ? `${(shown / max) * 68}%` : 0, backgroundImage: BAR_TEXTURE }}
                      />
                      <span className={styles.num}>
                        <b>{votePercent(shown, state?.total ?? 0)}%</b> {Math.floor(shown)} phiếu
                      </span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </main>
      {hasWinner && run > 0 && (
        <div key={run} className={styles.confetti} aria-hidden="true">
          {CONFETTI.map((style, i) => (
            <svg key={i} viewBox="0 0 10 12" fill="currentColor" style={style}>
              <path d="M0 0l5 4v8l-5-4zM10 0l-5 4v8l5-4z" />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
}
