"use client";

import { CSSProperties, useEffect, useMemo, useState } from "react";
import qrcode from "qrcode-generator";
import {
  VOTE_ACTS,
  VOTE_EVENT,
  VOTE_TITLE,
  VoteState,
  fetchVoteState,
  startPolling,
} from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { phudu } from "./font";
import { BAND_IMAGE, BAR_TEXTURE } from "./knit";
import styles from "./voting.module.css";

export function VoteScreenClient() {
  const [state, setState] = useState<VoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voteUrl, setVoteUrl] = useState("");

  useEffect(() => {
    setVoteUrl(`${window.location.origin}/binh-chon`);
    return startPolling(async () => {
      try {
        setState(await fetchVoteState(null));
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    }, 2000);
  }, []);

  const qrSvg = useMemo(() => {
    if (!voteUrl) return "";
    const qr = qrcode(0, "M");
    qr.addData(voteUrl);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }, [voteUrl]);

  const counts = state?.counts ?? null;
  const max = counts ? Math.max(...Object.values(counts)) : 0;
  const status = !state
    ? "Đang tải…"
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
        <ol className={styles.rows}>
          {VOTE_ACTS.map((act) => {
            const n = counts?.[act.id] ?? 0;
            const win = state?.phase === "closed" && max > 0 && n === max;
            return (
              <li key={act.id} className={`${styles.row} ${win ? styles.win : ""}`}>
                <ActPatch n={act.id} />
                <div>
                  <h2>{act.name}</h2>
                  <p className={styles.by}>{act.by}</p>
                  {counts && (
                    <div className={styles.meter}>
                      <div
                        className={styles.bar}
                        style={{ width: max ? `${(n / max) * 78}%` : 0, backgroundImage: BAR_TEXTURE }}
                      />
                      <span className={styles.num}>{n} phiếu</span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
