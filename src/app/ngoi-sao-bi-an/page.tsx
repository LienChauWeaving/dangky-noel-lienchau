import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Ngôi Sao Bí Ẩn — Sự kiện Noel | Liên Châu",
  description:
    "Đăng ký tham gia / casting Ngôi Sao Bí Ẩn (The Hidden Star) — Sự kiện Giáng Sinh Công ty Liên Châu.",
  openGraph: {
    title: "Đăng ký Ngôi Sao Bí Ẩn — Sự kiện Noel | Liên Châu",
    description:
      "Đăng ký tham gia / casting Ngôi Sao Bí Ẩn (The Hidden Star) — Sự kiện Noel Liên Châu.",
    url: "/ngoi-sao-bi-an",
  },
};

export default function NgoiSaoBiAnPage() {
  return <RegistrationPageClient initialActivity="ngoi_sao_bi_an" />;
}
