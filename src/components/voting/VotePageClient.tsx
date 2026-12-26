"use client";

import { CSSProperties, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  VOTE_ACTS,
  VOTE_EVENT,
  VOTE_TITLE,
  VoteError,
  VoteState,
  castVote,
  fetchVoteState,
  getDeviceId,
  startPolling,
} from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { phudu } from "./font";
import { BAND_IMAGE } from "./knit";
import { formatCountdown, useCountdown } from "./useCountdown";
import { VoteRows, useReveal } from "./VoteResults";
import styles from "./voting.module.css";

function statusText(state: VoteState, open: boolean, selected: number | null): string {
  const { phase, myVote } = state;
  if (phase === "waiting")
    return "Chưa mở bình chọn. Trang sẽ tự cập nhật khi ban tổ chức mở.";
  if (!open)
    return myVote
      ? `Bình chọn đã đóng. Bạn đã chọn tiết mục số ${myVote}.`
      : "Bình chọn đã đóng.";
  if (!myVote) return "Mỗi điện thoại có một phiếu.";
  return selected !== myVote
    ? `Phiếu hiện tại của bạn: tiết mục số ${myVote}.`
    : `Đã ghi nhận phiếu cho tiết mục số ${myVote}. Chạm tiết mục khác nếu muốn đổi.`;
}

export function VotePageClient() {
  const [state, setState] = useState<VoteState | null>(null);
  // null: đang theo phiếu đã gửi; có số: khách vừa chạm chọn, chưa gửi
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; network: boolean } | null>(null);
  const version = useRef(0);
  const lastRound = useRef<number | null>(null);

  const reveal = useReveal();
  const { run, track } = reveal;
  const left = useCountdown(state);

  const accept = useCallback((next: VoteState) => {
    track(next);
    if (next.phase !== "open" || (lastRound.current !== null && lastRound.current !== next.round)) {
      setPicked(null);
    }
    lastRound.current = next.round;
    setState(next);
  }, [track]);

  // Khách đang cuộn dở thì đưa về đầu trang để xem công bố
  useEffect(() => {
    if (!run) return;
    setError(null);
    window.scrollTo({ top: 0 });
  }, [run]);

  useEffect(
    () =>
      startPolling(async () => {
        const v = version.current;
        try {
          const next = await fetchVoteState(getDeviceId());
          if (v !== version.current) return; // phiếu vừa gửi mới hơn
          accept(next);
          setError((e) => (e?.network ? null : e));
        } catch (e) {
          setError({
            text: (e as Error).message,
            network: e instanceof VoteError && e.kind === "network",
          });
        }
      }, 6000),
    [accept]
  );

  const revealed = state?.revealed ?? false;
  const open = state?.phase === "open" && !revealed && left !== 0;
  const selected = picked ?? state?.myVote ?? null;
  const changed = selected !== null && selected !== state?.myVote;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !changed || selected === null) return;
    const device = getDeviceId();
    if (!device) {
      setError({
        text: "Trình duyệt đang chặn lưu dữ liệu. Hãy mở trang bằng Chrome hoặc Safari rồi thử lại.",
        network: false,
      });
      return;
    }
    setBusy(true);
    setError(null);
    version.current++;
    try {
      accept(await castVote(device, selected));
      setPicked(null);
    } catch (err) {
      setError({ text: (err as Error).message, network: false });
    } finally {
      version.current++;
      setBusy(false);
    }
  };

  return (
    <div className={`${styles.page} ${phudu.variable}`}>
      <div
        className={styles.band}
        style={{ "--band-h": "76px", backgroundImage: BAND_IMAGE } as CSSProperties}
      />
      <main className={styles.vote}>
        <header>
          <h1>{VOTE_TITLE}</h1>
          <p>{VOTE_EVENT}</p>
          <p className={styles.lead}>
            {revealed ? "Kết quả bình chọn" : "Chọn một tiết mục bạn yêu thích nhất."}
          </p>
        </header>
        {revealed ? (
          <div className={styles.result}>
            <VoteRows state={state} reveal={reveal} />
          </div>
        ) : (
          <form id="vote-form" onSubmit={submit}>
            <fieldset className={styles.acts} aria-label="Các tiết mục dự thi">
              {VOTE_ACTS.map((act) => (
                <label key={act.id} className={styles.act}>
                  <input
                    type="radio"
                    name="act"
                    value={act.id}
                    checked={selected === act.id}
                    disabled={!open || busy}
                    onChange={() => {
                      setPicked(act.id);
                      setError(null);
                    }}
                  />
                  <ActPatch n={act.id} />
                  <div>
                    <p className={styles.kind}>{act.kind}</p>
                    <h2>{act.name}</h2>
                    <p className={styles.by}>{act.by}</p>
                    {state?.myVote === act.id && <span className={styles.mine}>Phiếu của bạn</span>}
                  </div>
                  <span className={styles.tick} aria-hidden="true" />
                </label>
              ))}
            </fieldset>
          </form>
        )}
      </main>
      <div className={styles.dock}>
        <div>
          {open && left !== null && (
            <p role="timer" className={`${styles.time} ${left <= 10 ? styles.hurry : ""}`}>
              Còn {formatCountdown(left)}
            </p>
          )}
          <p role="status" className={error ? styles.err : undefined}>
            {error?.text ??
              (!state
                ? "Đang tải…"
                : revealed && reveal.stage !== "done"
                  ? "Đang công bố kết quả…"
                  : statusText(state, open, selected))}
          </p>
          {open && (changed || !state.myVote) && (
            <button className={styles.btn} form="vote-form" disabled={busy || !changed}>
              {busy
                ? "Đang gửi…"
                : !changed
                  ? "Bình chọn"
                  : state.myVote
                    ? `Đổi phiếu sang tiết mục số ${selected}`
                    : `Bình chọn tiết mục số ${selected}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
