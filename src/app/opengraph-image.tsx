import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import path from "path";

export const alt = "Đăng ký Chuỗi Hoạt Động Noel — Liên Châu";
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
            "linear-gradient(135deg, #0f4c2e 0%, #1d7a4c 55%, #145937 100%)",
          padding: "56px 72px",
          color: "#ffffff",
          position: "relative",
        }}
      >
        {/* Decorative top accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "12px",
            background: "linear-gradient(90deg, #dc2626, #f59e0b, #dc2626)",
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

        {/* Right: Event details */}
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
              backgroundColor: "#dc2626",
              color: "#ffffff",
              fontSize: "24px",
              fontWeight: 700,
              padding: "10px 22px",
              borderRadius: "999px",
              letterSpacing: "1px",
            }}
          >
            SỰ KIỆN GIÁNG SINH CÔNG TY
          </div>

          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            Đăng Ký Chuỗi Hoạt Động Noel
          </div>

          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#d1fae5",
            }}
          >
            Hội thao (Đá bóng • Cầu lông • Kéo co) & Creative Lab
          </div>

          <div
            style={{
              marginTop: "12px",
              fontSize: "24px",
              fontWeight: 600,
              color: "#fde68a",
            }}
          >
            lienchau.io.vn
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
