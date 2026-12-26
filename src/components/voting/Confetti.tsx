import styles from "./voting.module.css";

// Mũi len rơi khi có tiết mục thắng. Tính từ chỉ số để vị trí luôn cố định.
// --wait: chờ thêm cho khớp với hiệu ứng khác, đặt trong CSS.
const CONFETTI = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 56.98) % 100}%`,
  width: `${0.9 + ((i * 7) % 5) * 0.2}em`,
  color: ["#eeb33f", "#f8efdf", "#2f8a68"][i % 3],
  animationDelay: `calc(${(((i * 75.48) % 100) * 3) / 100}s + var(--wait, 0s))`,
  animationDuration: `${3.5 + ((i * 13) % 10) / 4}s`,
}));

export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {CONFETTI.map((style, i) => (
        <svg key={i} viewBox="0 0 10 12" fill="currentColor" style={style}>
          <path d="M0 0l5 4v8l-5-4zM10 0l-5 4v8l5-4z" />
        </svg>
      ))}
    </div>
  );
}
