import type { Metadata } from "next";

import { ProfileView } from "@/components/account/profile-view";

export const metadata: Metadata = {
  title: "Profile | Marketly Account",
  description: "Your personal details and email verification status.",
};

export default function AccountProfilePage() {
  return <ProfileView />;
}
