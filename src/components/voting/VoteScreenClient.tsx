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
import { VoteRows, useReveal } from "./VoteResults";
import styles from "./voting.module.css";

export function VoteScreenClient() {
  const [state, setState] = useState<VoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voteUrl, setVoteUrl] = useState("");
  const reveal = useReveal();
  const { track } = reveal;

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

  const revealing = state?.revealed && reveal.stage !== "done";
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
      <StageScene />
      <main>
        <div>
          <h1>{VOTE_TITLE}</h1>
          <p className={styles.sub}>{VOTE_EVENT}</p>
          {state?.phase !== "closed" && voteUrl && (
            <>
              <div className={`${styles.qr} ${state?.phase === "open" ? styles.qrOpen : ""}`} dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <p className={styles.link}>{voteUrl.replace(/^https?:\/\//, "")}</p>
            </>
          )}
          <p className={styles.status} role="status">
            {error ?? status}
          </p>
        </div>
        <VoteRows state={state} reveal={reveal} alwaysAnimate />
      </main>
    </div>
  );
}
