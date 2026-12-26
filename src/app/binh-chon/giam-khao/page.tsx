import type { Metadata } from "next";
import { JudgePageClient } from "@/components/voting/JudgePageClient";

export const metadata: Metadata = {
  title: "Giám khảo chấm điểm | Liên Châu",
  robots: { index: false },
};

export default function Page() {
  return <JudgePageClient code={null} />;
}
