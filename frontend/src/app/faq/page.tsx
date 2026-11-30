import type { Metadata } from "next";

import { FaqContent } from "@/components/faq/faq-content";

export const metadata: Metadata = {
  title: "FAQ | Marketly",
  description:
    "Answers about Marketly delivery, returns, payments, accounts, and the local growers we source from.",
};

export default function FaqPage() {
  return <FaqContent />;
}
