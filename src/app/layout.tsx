import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Đăng ký Chuỗi Hoạt Động Noel | Liên Châu",
  description:
    "Cổng đăng ký tham gia Hội thao (Đá bóng, Cầu lông, Kéo co) và Creative Lab sự kiện Noel Công ty Liên Châu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${beVietnamPro.className} antialiased`}>{children}</body>
    </html>
  );
}
