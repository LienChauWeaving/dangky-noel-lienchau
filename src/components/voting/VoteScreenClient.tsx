"use client";

import { useEffect, useMemo, useState } from "react";
import qrcode from "qrcode-generator";
import {
  VOTE_EVENT,
  VOTE_TITLE,
  VoteState,
  fetchVoteState,
  startPolling,
} from "@/lib/voting";
import { phudu } from "./font";
import { StageScene } from "./StageScene";
import { formatCountdown, useCountdown } from "./useCountdown";
import { VoteRows, useReveal } from "./VoteResults";
import styles from "./voting.module.css";

export function VoteScreenClient() {
  const [state, setState] = useState<VoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voteUrl, setVoteUrl] = useState("");
  const reveal = useReveal();
  const { track } = reveal;
  const left = useCountdown(state);

  useEffect(() => {
    setVoteUrl(`${window.location.origin}/binh-chon`);
    return startPolling(async () => {
      try {
        const next = await fetchVoteState(null);
        track(next);
        setState(next);
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    }, 2000);
  }, [track]);

  const qrSvg = useMemo(() => {
    if (!voteUrl) return "";
    const qr = qrcode(0, "M");
    qr.addData(voteUrl);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }, [voteUrl]);

  const revealed = state?.revealed ?? false;
  const open = state?.phase === "open" && left !== 0;
  const status = !state
    ? "Đang tải…"
    : revealed
      ? reveal.stage !== "done"
        ? "Đang công bố kết quả…"
        : `Bình chọn đã đóng với ${state.total} phiếu.`
      : state.phase === "waiting"
        ? "Sắp mở bình chọn"
        : open
          ? `Quét mã để bình chọn. Đã có ${state.total} phiếu.`
          : `Đã đóng bình chọn với ${state.total} phiếu. Chờ công bố kết quả.`;

  return (
    <div className={`${styles.page} ${styles.stage} ${phudu.variable}`}>
      <StageScene />
      <main className={revealed ? styles.board : styles.invite}>
        <div>
          <h1>{VOTE_TITLE}</h1>
          <p className={styles.sub}>{VOTE_EVENT}</p>
          {!revealed && voteUrl && (
            <>
              <div className={`${styles.qr} ${open ? styles.qrOpen : ""}`} dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <p className={styles.link}>{voteUrl.replace(/^https?:\/\//, "")}</p>
            </>
          )}
          {!revealed && open && left !== null && (
            <p role="timer" className={`${styles.clock} ${left <= 10 ? styles.hurry : ""}`}>
              {formatCountdown(left)}
            </p>
          )}
          <p className={styles.status} role="status">
            {error ?? status}
          </p>
        </div>
        {revealed && <VoteRows state={state} reveal={reveal} alwaysAnimate />}
      </main>
    </div>
  );
}
