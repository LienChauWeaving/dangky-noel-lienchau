"use client";

const SNOWFLAKES = [
  { left: "4%", size: "18px", duration: "11s", delay: "0s", color: "rgba(31, 122, 76, 0.38)" },
  { left: "10%", size: "14px", duration: "14s", delay: "1.5s", color: "rgba(56, 189, 248, 0.48)" },
  { left: "17%", size: "22px", duration: "12.5s", delay: "3s", color: "rgba(201, 59, 59, 0.32)" },
  { left: "24%", size: "15px", duration: "15s", delay: "0.8s", color: "rgba(31, 122, 76, 0.35)" },
  { left: "32%", size: "20px", duration: "11.5s", delay: "4.2s", color: "rgba(56, 189, 248, 0.45)" },
  { left: "40%", size: "16px", duration: "13.5s", delay: "2.1s", color: "rgba(201, 59, 59, 0.30)" },
  { left: "48%", size: "24px", duration: "12s", delay: "5s", color: "rgba(31, 122, 76, 0.40)" },
  { left: "56%", size: "15px", duration: "16s", delay: "1.2s", color: "rgba(56, 189, 248, 0.46)" },
  { left: "64%", size: "19px", duration: "13s", delay: "3.6s", color: "rgba(201, 59, 59, 0.32)" },
  { left: "72%", size: "14px", duration: "14.5s", delay: "0.4s", color: "rgba(31, 122, 76, 0.36)" },
  { left: "80%", size: "21px", duration: "11.8s", delay: "2.8s", color: "rgba(56, 189, 248, 0.48)" },
  { left: "88%", size: "16px", duration: "13.8s", delay: "4.5s", color: "rgba(201, 59, 59, 0.30)" },
  { left: "95%", size: "18px", duration: "12.2s", delay: "1.9s", color: "rgba(31, 122, 76, 0.38)" },
];

export function FestiveBackground() {
  return (
    <>
      {/* Dải màu Noel nhẹ nhàng trên cùng */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-1 bg-gradient-to-r from-[#1f7a4c] via-[#c93b3b] to-[#1f7a4c]"
      />

      {/* Tuyết rơi nhẹ nhàng nhưng rõ nét */}
      <div aria-hidden="true">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="snowflake"
            style={{
              left: flake.left,
              fontSize: flake.size,
              color: flake.color,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          >
            {idx % 2 === 0 ? "❄" : "❅"}
          </span>
        ))}
      </div>
    </>
  );
}
