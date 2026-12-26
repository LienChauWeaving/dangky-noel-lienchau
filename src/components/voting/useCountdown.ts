import { useEffect, useRef, useState } from "react";
import { VoteState } from "@/lib/voting";

/** Số giây còn lại để bình chọn; null khi không mở hoặc không giới hạn giờ. */
export function useCountdown(state: VoteState | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    if (state?.phase !== "open" || state.secondsLeft == null) {
      deadline.current = null;
      setLeft(null);
      return;
    }
    // Máy chủ gửi số giây còn lại nên đồng hồ điện thoại sai cũng không sao.
    // Chỉ chỉnh khi lệch nhiều, để số không giật theo độ trễ mạng.
    const next = Date.now() + state.secondsLeft * 1000;
    if (deadline.current === null || Math.abs(next - deadline.current) > 1500) {
      deadline.current = next;
    }
    const tick = () =>
      setLeft(Math.max(0, Math.ceil((deadline.current! - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [state]);

  return left;
}

export const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
