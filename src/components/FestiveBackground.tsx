"use client";

const SNOWFLAKES = [
  { left: "6%", size: "13px", duration: "13s", delay: "0s" },
  { left: "16%", size: "11px", duration: "16s", delay: "2.5s" },
  { left: "28%", size: "14px", duration: "14s", delay: "1s" },
  { left: "42%", size: "11px", duration: "17s", delay: "4s" },
  { left: "58%", size: "15px", duration: "13.5s", delay: "1.8s" },
  { left: "72%", size: "12px", duration: "15.5s", delay: "3.2s" },
  { left: "84%", size: "14px", duration: "14.5s", delay: "0.6s" },
  { left: "93%", size: "11px", duration: "16.5s", delay: "4.5s" },
];

export function FestiveBackground() {
  return (
    <>
      {/* Dải màu Noel nhẹ nhàng trên cùng */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-1 bg-gradient-to-r from-[#1f7a4c] via-[#c93b3b] to-[#1f7a4c]"
      />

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
              color:
                idx % 3 === 0
                  ? "rgba(201, 59, 59, 0.16)"
                  : "rgba(31, 122, 76, 0.18)",
            }}
          >
            ❄
          </span>
        ))}
      </div>
    </>
  );
}
