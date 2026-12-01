import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Creative Lab — Sự kiện Noel | Liên Châu",
  description:
    "Đăng ký đội thi Creative Lab (03 sản phẩm & ý nghĩa) — Sự kiện Giáng Sinh Công ty Liên Châu.",
  openGraph: {
    title: "Đăng ký Creative Lab — Sự kiện Noel | Liên Châu",
    description:
      "Đăng ký đội thi Creative Lab (03 sản phẩm & ý nghĩa) — Sự kiện Noel Liên Châu.",
    url: "/creative-lab",
  },
};

export default function CreativeLabPage() {
  return <RegistrationPageClient initialActivity="creative_lab" />;
}
