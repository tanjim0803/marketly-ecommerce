import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Shopping Cart | Marketly",
  description:
    "Review the items saved to your Marketly cart, update quantities, and continue to checkout.",
};

export default function CartPage() {
  return <CartView />;
}
