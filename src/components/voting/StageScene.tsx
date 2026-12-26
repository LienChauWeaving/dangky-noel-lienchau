import { CSSProperties } from "react";
import { BAND_IMAGE } from "./knit";
import styles from "./voting.module.css";

// Vị trí và nhịp tính từ chỉ số nên luôn cố định, trông vẫn ngẫu nhiên.
// Chỉ động vào transform và opacity để máy nối màn LED chạy nhẹ.
const spread = (i: number, step: number) => (i * step) % 1;

const SNOW = Array.from({ length: 70 }, (_, i) => {
  const near = spread(i, 0.618); // 0 xa → 1 gần: to hơn, sáng hơn, rơi nhanh hơn
  const duration = 20 - near * 11;
  return {
    crystal: i % 4 === 0,
    style: {
      left: `${spread(i, 0.5698) * 104 - 4}%`,
      "--size": `${(i % 4 === 0 ? 0.9 : 0.25) + near * (i % 4 === 0 ? 1.1 : 0.4)}em`,
      "--drift": `${(spread(i, 0.37) - 0.3) * 12}em`,
      opacity: 0.35 + near * 0.55,
      animationDuration: `${duration}s`,
      animationDelay: `${-spread(i, 0.7548) * duration}s`,
    } as CSSProperties,
  };
});

const STARS = Array.from({ length: 26 }, (_, i) => ({
  left: `${spread(i, 0.7548) * 98 + 1}%`,
  top: `${spread(i, 0.5698) * 80 + 16}%`,
  width: `${0.8 + spread(i, 0.618) * 1.3}em`,
  animationDuration: `${2.4 + spread(i, 0.37) * 2.6}s`,
  animationDelay: `${-spread(i, 0.83) * 5}s`,
}));

const BULB_COLORS = ["#ffd166", "#ff6b6b", "#7ee0a8", "#fff3d6"];
const BULBS = Array.from({ length: 32 }, (_, i) => ({
  color: BULB_COLORS[i % 4],
  // Dây võng xuống theo từng nhịp 8 bóng; làm tròn để máy chủ và trình duyệt ra cùng số
  marginTop: `${(Math.sin((((i % 8) + 0.5) / 8) * Math.PI) * 1.1).toFixed(2)}em`,
  animationDelay: `${-(i % 4) * 0.6}s`,
}));

function Flakes({ count }: { count: number }) {
  return (
    <>
      {SNOW.slice(0, count).map(({ crystal, style }, i) => (
        <div key={i} className={styles.flake} style={style}>
          {crystal ? (
            <svg viewBox="-12 -12 24 24">
              {[0, 60, 120].map((r) => (
                <path key={r} transform={`rotate(${r})`} d="M0-11V11M-3-9l3 3 3-3M-3 9l3-3 3 3" />
              ))}
            </svg>
          ) : (
            <i />
          )}
        </div>
      ))}
    </>
  );
}

/** Tuyết rơi phủ nền cả trang, dùng cho trang điện thoại. */
export function Snowfall({ count }: { count: number }) {
  return (
    <div className={`${styles.scene} ${styles.sceneFixed}`} aria-hidden="true">
      <Flakes count={count} />
    </div>
  );
}

/** Nền chuyển động của màn hình lớn; nằm dưới nội dung nên không che mã QR. */
export function StageScene() {
  return (
    <>
      <div className={styles.scene} aria-hidden="true">
        <div className={`${styles.glow} ${styles.glowGold}`} />
        <div className={`${styles.glow} ${styles.glowRose}`} />
        <div className={`${styles.glow} ${styles.glowPine}`} />
        {STARS.map((style, i) => (
          <svg key={i} className={styles.star} viewBox="0 0 24 24" style={style}>
            <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" />
          </svg>
        ))}
        <Flakes count={SNOW.length} />
      </div>
      <div className={styles.garland} aria-hidden="true">
        <div className={styles.garlandKnit} style={{ backgroundImage: BAND_IMAGE }} />
      </div>
      <div className={styles.bulbs} aria-hidden="true">
        {BULBS.map((style, i) => (
          <span key={i} style={style} />
        ))}
      </div>
    </>
  );
}
