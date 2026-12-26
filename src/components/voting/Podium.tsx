import { CSSProperties } from "react";
import { PodiumEntry, VOTE_ACTS, VOTE_TITLE, prizeOf } from "@/lib/voting";
import { ActPatch } from "./ActPatch";
import { Confetti } from "./Confetti";
import styles from "./voting.module.css";

/** Bục 5 bậc trên màn hình lớn; `entries` là các tiết mục đã công bố, từ hạng thấp lên. */
export function Podium({ entries }: { entries: PodiumEntry[] }) {
  return (
    <main className={styles.podium}>
      <header>
        <h1>{VOTE_TITLE}</h1>
        <p className={styles.sub}>Kết quả chung cuộc</p>
      </header>
      <ol className={styles.stairs}>
        {VOTE_ACTS.map((_, i) => {
          const entry = entries[i];
          const act = entry && VOTE_ACTS.find((a) => a.id === entry.act);
          // Chưa công bố thì theo thứ tự bậc; đồng hạng thì hai bậc cao bằng nhau
          const rank = entry?.rank ?? VOTE_ACTS.length - i;
          const prize = prizeOf(rank);
          return (
            <li
              key={i}
              className={`${styles.stair} ${act ? styles.stairOn : ""} ${rank === 1 ? styles.stairTop : ""}`}
              style={{ "--rank": rank } as CSSProperties}
            >
              {act && (
                <div key={act.id} className={styles.who}>
                  <ActPatch n={act.id} />
                  <h2>{act.name}</h2>
                  <p>{act.by}</p>
                </div>
              )}
              <div className={styles.block}>
                <p>{prize.title}</p>
                <strong>{prize.name}</strong>
              </div>
            </li>
          );
        })}
      </ol>
      {entries.length === VOTE_ACTS.length && <Confetti />}
    </main>
  );
}
