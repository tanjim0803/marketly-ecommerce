import type { Metadata } from "next";

import { AboutContent } from "@/components/about/about-content";

export const metadata: Metadata = {
  title: "About Us | Marketly",
  description:
    "Learn how Marketly connects local growers and trusted makers with your kitchen — fresh groceries, fair prices, and same-day delivery.",
};

export default function AboutUsPage() {
  return <AboutContent />;
}
