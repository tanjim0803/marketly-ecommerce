import type { Metadata } from "next";

import { ShippingManager } from "@/components/admin/shipping-manager";

export const metadata: Metadata = {
  title: "Shipping | Marketly Admin",
};

export default function AdminShippingPage() {
  return <ShippingManager />;
}
