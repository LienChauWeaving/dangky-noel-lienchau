import type { Metadata } from "next";
import { JudgePageClient } from "@/components/voting/JudgePageClient";

export const metadata: Metadata = {
  title: "Giám khảo chấm điểm | Liên Châu",
  robots: { index: false },
};

/** Link riêng của từng giám khảo: mở là vào thẳng, không cần đăng nhập. */
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <JudgePageClient code={(await params).code} />;
}
