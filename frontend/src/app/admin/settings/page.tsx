import type { Metadata } from "next";

import { SettingsPanel } from "@/components/admin/settings-panel";

export const metadata: Metadata = {
  title: "Settings | Marketly Admin",
};

export default function AdminSettingsPage() {
  return <SettingsPanel />;
}
