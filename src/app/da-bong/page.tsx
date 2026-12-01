import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Đá Bóng — Hội thao Noel | Liên Châu",
  description:
    "Đăng ký đội bóng tham gia Hội thao Giáng Sinh Công ty Liên Châu (tên đội, đội trưởng, thành viên & cân nặng).",
  openGraph: {
    title: "Đăng ký Đá Bóng — Hội thao Noel | Liên Châu",
    description:
      "Đăng ký đội bóng tham gia Hội thao Giáng Sinh Công ty Liên Châu.",
    url: "/da-bong",
  },
};

export default function DaBongPage() {
  return <RegistrationPageClient initialActivity="da_bong" />;
}
