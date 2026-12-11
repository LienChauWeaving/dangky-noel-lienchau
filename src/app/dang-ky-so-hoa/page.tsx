import type { Metadata } from "next";
import { AutomationPageClient } from "@/components/automation/AutomationPageClient";

export const metadata: Metadata = {
  title: "Đăng ký Tự động hóa Công việc | Công ty Dệt Liên Châu",
  description:
    "Cổng đăng ký các công việc thủ công, lặp đi lặp lại cần tự động hóa và theo dõi số giờ tiết kiệm mỗi tháng — Công ty Dệt Liên Châu.",
};

export default function DangKySoHoaPage() {
  return <AutomationPageClient />;
}
