import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Kéo Co — Hội thao Noel | Liên Châu",
  description:
    "Đăng ký đội thi đấu Kéo co — Hội thao Giáng Sinh Công ty Liên Châu.",
  openGraph: {
    title: "Đăng ký Kéo Co — Hội thao Noel | Liên Châu",
    description:
      "Đăng ký đội thi đấu Kéo co — Hội thao Giáng Sinh Công ty Liên Châu.",
    url: "/keo-co",
  },
};

export default function KeoCoPage() {
  return <RegistrationPageClient initialActivity="keo_co" />;
}
