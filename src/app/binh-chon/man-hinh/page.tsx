import type { Metadata } from "next";
import { VoteScreenClient } from "@/components/voting/VoteScreenClient";

export const metadata: Metadata = {
  title: "Màn hình bình chọn | Liên Châu",
  robots: { index: false },
};

export default function Page() {
  return <VoteScreenClient />;
}
