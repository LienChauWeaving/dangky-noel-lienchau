import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import path from "path";

export const alt = "Đăng ký Tự động hóa Công việc — Công ty Dệt Liên Châu";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(
    path.join(process.cwd(), "public", "logo.jpg")
  );
  const logoBase64 = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #064e3b 0%, #047857 55%, #065f46 100%)",
          padding: "56px 72px",
          color: "#ffffff",
          position: "relative",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        {/* Top corporate green-teal accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "12px",
            background: "linear-gradient(90deg, #10b981, #34d399, #059669)",
          }}
        />

        {/* Left: Logo card */}
        <div
          style={{
            width: "340px",
            height: "340px",
            borderRadius: "36px",
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoBase64}
            alt="Liên Châu Logo"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </div>

        {/* Right: Project details */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "660px",
            gap: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              backgroundColor: "#10b981",
              color: "#022c22",
              fontSize: "22px",
              fontWeight: 700,
              padding: "10px 22px",
              borderRadius: "999px",
              letterSpacing: "0.04em",
            }}
          >
            DỰ ÁN CHUYỂN ĐỔI TỰ ĐỘNG HÓA
          </div>

          <div
            style={{
              fontSize: "54px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            Đăng Ký Tự Động Hóa Công Việc
          </div>

          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#d1fae5",
            }}
          >
            Công ty Dệt Liên Châu · Đề xuất các công việc thủ công, lặp lại cần số hóa
          </div>

          <div
            style={{
              fontSize: "22px",
              color: "#a7f3d0",
              marginTop: "6px",
            }}
          >
            lienchau.io.vn/dang-ky-so-hoa
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
