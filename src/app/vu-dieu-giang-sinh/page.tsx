import type { Metadata } from "next";
import { RegistrationPageClient } from "@/components/RegistrationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Vũ Điệu Giáng Sinh — Sự kiện Noel | Liên Châu",
  description:
    "Đăng ký tiết mục Vũ Điệu Giáng Sinh (tập thể, thời lượng ≤ 5 phút, có hỗ trợ kinh phí) — Sự kiện Giáng Sinh Công ty Liên Châu.",
  openGraph: {
    title: "Đăng ký Vũ Điệu Giáng Sinh — Sự kiện Noel | Liên Châu",
    description:
      "Đăng ký tiết mục Vũ Điệu Giáng Sinh — Đêm Gala Giáng Sinh Cùng Liên Châu 2026.",
    url: "/vu-dieu-giang-sinh",
  },
};

export default function VuDieuGiangSinhPage() {
  return <RegistrationPageClient initialActivity="vu_dieu_giang_sinh" />;
}
