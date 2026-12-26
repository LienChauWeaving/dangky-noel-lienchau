import type { Metadata } from "next";
import { VoteAdminClient } from "@/components/voting/VoteAdminClient";

export const metadata: Metadata = {
  title: "Quản trị bình chọn | Liên Châu",
  robots: { index: false },
};

export default function Page() {
  return <VoteAdminClient />;
}
