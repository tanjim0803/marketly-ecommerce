import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/overview";

export const metadata: Metadata = {
  title: "Overview | Marketly Account",
};

export default function AccountOverviewPage() {
  return <AccountOverview />;
}
