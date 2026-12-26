import type { Metadata } from "next";
import { VotePageClient } from "@/components/voting/VotePageClient";

export const metadata: Metadata = {
  title: "Bình chọn Vũ điệu Giáng sinh | Liên Châu",
  description: "Bình chọn tiết mục bạn yêu thích nhất trong đêm Gala Dinner 2026 của Liên Châu.",
  openGraph: {
    title: "Bình chọn Vũ điệu Giáng sinh | Liên Châu",
    description: "Bình chọn tiết mục bạn yêu thích nhất trong đêm Gala Dinner 2026 của Liên Châu.",
    url: "/binh-chon",
  },
};

export default function Page() {
  return <VotePageClient />;
}
