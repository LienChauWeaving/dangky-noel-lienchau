"use client";

const SNOWFLAKES = [
  { left: "4%", size: "14px", duration: "11s", delay: "0s" },
  { left: "11%", size: "10px", duration: "14s", delay: "2s" },
  { left: "19%", size: "16px", duration: "12s", delay: "4s" },
  { left: "27%", size: "11px", duration: "15s", delay: "1s" },
  { left: "35%", size: "15px", duration: "10.5s", delay: "3.5s" },
  { left: "44%", size: "12px", duration: "13s", delay: "0.8s" },
  { left: "53%", size: "17px", duration: "11.5s", delay: "2.5s" },
  { left: "62%", size: "10px", duration: "16s", delay: "5s" },
  { left: "70%", size: "14px", duration: "12.5s", delay: "1.5s" },
  { left: "79%", size: "12px", duration: "14.5s", delay: "3s" },
  { left: "87%", size: "16px", duration: "11s", delay: "0.4s" },
  { left: "94%", size: "11px", duration: "13.5s", delay: "4.2s" },
];

const BULB_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#fde047",
  "#ef4444",
  "#38bdf8",
  "#f59e0b",
  "#22c55e",
];

export function FestiveBackground() {
  return (
    <>
      {/* Dây đèn Giáng Sinh lung linh trên cùng */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-around overflow-hidden px-2"
      >
        {Array.from({ length: 18 }).map((_, idx) => {
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          return (
            <div key={idx} className="flex flex-col items-center">
              <div className="h-2 w-0.5 bg-emerald-950/60" />
              <div
                className="fairy-bulb h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 10px 2px ${color}`,
                  animationDelay: `${(idx % 5) * 0.4}s`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Tuyết rơi nhẹ nhàng */}
      <div aria-hidden="true">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="snowflake"
            style={{
              left: flake.left,
              fontSize: flake.size,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          >
            ❄
          </span>
        ))}
      </div>
    </>
  );
}
