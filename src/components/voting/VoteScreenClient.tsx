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
import { Podium } from "./Podium";
import { StageScene } from "./StageScene";
import { formatCountdown, useCountdown } from "./useCountdown";
import styles from "./voting.module.css";

export function VoteScreenClient() {
  const [state, setState] = useState<VoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voteUrl, setVoteUrl] = useState("");
  const left = useCountdown(state);

  useEffect(() => {
    setVoteUrl(`${window.location.origin}/binh-chon`);
    return startPolling(async () => {
      try {
        setState(await fetchVoteState(null));
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    }, 1000);
  }, []);

  const qrSvg = useMemo(() => {
    if (!voteUrl) return "";
    const qr = qrcode(0, "M");
    qr.addData(voteUrl);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }, [voteUrl]);

  const open = state?.phase === "open" && left !== 0;
  const status = !state
    ? "Đang tải…"
    : state.phase === "waiting"
      ? "Sắp mở bình chọn"
      : open
        ? `Quét mã để bình chọn. Đã có ${state.total} phiếu.`
        : `Đã đóng bình chọn với ${state.total} phiếu.`;

  if (state?.podium) {
    return (
      <div className={`${styles.page} ${styles.stage} ${phudu.variable}`}>
        <StageScene />
        <Podium entries={state.podium} />
      </div>
    );
  }

  return (
    <div className={`${styles.page} ${styles.stage} ${phudu.variable}`}>
      <StageScene />
      <main className={styles.invite}>
        <div>
          <h1>{VOTE_TITLE}</h1>
          <p className={styles.sub}>{VOTE_EVENT}</p>
          {voteUrl && (
            <>
              <div className={`${styles.qr} ${open ? styles.qrOpen : ""}`} dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <p className={styles.link}>{voteUrl.replace(/^https?:\/\//, "")}</p>
            </>
          )}
          {open && left !== null && (
            <p role="timer" className={`${styles.clock} ${left <= 10 ? styles.hurry : ""}`}>
              {formatCountdown(left)}
            </p>
          )}
          <p className={styles.status} role="status">
            {error ?? status}
          </p>
        </div>
      </main>
    </div>
  );
}
