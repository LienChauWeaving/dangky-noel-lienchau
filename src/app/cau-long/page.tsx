import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Cầu Lông — Hội thao Noel | Liên Châu",
  description:
    "Đăng ký thi đấu Cầu lông (Đơn nam, Đơn nữ, Đôi nam nữ) — Hội thao Giáng Sinh Công ty Liên Châu.",
  openGraph: {
    title: "Đăng ký Cầu Lông — Hội thao Noel | Liên Châu",
    description:
      "Đăng ký thi đấu Cầu lông (Đơn nam, Đơn nữ, Đôi nam nữ) — Hội thao Noel Liên Châu.",
    url: "/cau-long",
  },
};

export default function CauLongPage() {
  return <RegistrationPageClient initialActivity="cau_long" />;
}
