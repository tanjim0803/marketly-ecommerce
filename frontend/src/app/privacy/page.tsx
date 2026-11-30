import type { Metadata } from "next";

import { PrivacyContent } from "@/components/legal/privacy-content";

export const metadata: Metadata = {
  title: "Privacy Policy | Marketly",
  description:
    "How Marketly collects, uses, shares, and protects your personal information.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
