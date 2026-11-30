import type { Metadata } from "next";

import { ContactContent } from "@/components/contact/contact-content";

export const metadata: Metadata = {
  title: "Contact Us | Marketly",
  description:
    "Get in touch with Marketly for order support, product questions, returns, or partnership enquiries.",
};

export default function ContactUsPage() {
  return <ContactContent />;
}
