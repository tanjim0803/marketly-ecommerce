import type { Metadata } from "next";

import { ReturnsContent } from "@/components/legal/returns-content";

export const metadata: Metadata = {
  title: "Return Policy | Marketly",
  description:
    "Return eligibility, timelines, and refund process for Marketly grocery orders.",
};

export default function ReturnsPage() {
  return <ReturnsContent />;
}
