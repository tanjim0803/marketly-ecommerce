import type { Metadata } from "next";

import { TermsContent } from "@/components/legal/terms-content";

export const metadata: Metadata = {
  title: "Terms & Conditions | Marketly",
  description:
    "The terms that govern your use of Marketly, including orders, pricing, delivery, returns, and liability.",
};

export default function TermsPage() {
  return <TermsContent />;
}
