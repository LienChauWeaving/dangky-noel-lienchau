import type { Metadata } from "next";
import { AutomationPageClient } from "@/components/automation/AutomationPageClient";

const PAGE_TITLE = "Đăng ký Tự động hóa Công việc | Công ty Dệt Liên Châu";
const PAGE_DESCRIPTION =
  "Cổng đăng ký các công việc thủ công, lặp đi lặp lại cần tự động hóa và theo dõi số giờ tiết kiệm mỗi tháng — Công ty Dệt Liên Châu.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "Công ty Dệt Liên Châu",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/dang-ky-so-hoa",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function DangKySoHoaPage() {
  return <AutomationPageClient />;
}
