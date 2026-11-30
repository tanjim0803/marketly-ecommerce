import type { Metadata } from "next";

import { AccountShell } from "@/components/account/account-shell";

export const metadata: Metadata = {
  title: "My Account | Marketly",
  description:
    "Your Marketly profile, orders, delivery addresses, and account security.",
};

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AccountShell>{children}</AccountShell>;
}
