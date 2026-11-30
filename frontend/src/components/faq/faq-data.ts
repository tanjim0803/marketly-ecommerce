import type { LucideIcon } from "lucide-react";
import { Headset, Sprout, Truck, Undo2, User, Wallet } from "lucide-react";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  slug: string;
  title: string;
  icon: LucideIcon;
  description: string;
  items: FaqItem[];
};

export const faqCategories: FaqCategory[] = [
  {
    slug: "orders",
    title: "Orders & Delivery",
    icon: Truck,
    description: "How your groceries reach your kitchen.",
    items: [
      {
        id: "delivery-speed",
        question: "How fast do you deliver in Dhaka?",
        answer:
          "Orders confirmed before 4:00 PM arrive the same day across Dhanmondi, Gulshan, Banani, Mirpur, and Uttara. Outside those zones we deliver the next morning, and your order summary shows the exact slot before you pay.",
      },
      {
        id: "delivery-charges",
        question: "What are the delivery charges?",
        answer:
          "Delivery is ৳60 inside our primary Dhaka zones and ৳120 in extended areas, and it is free on orders over ৳2,500. There is no minimum order value, though orders under ৳300 carry a ৳20 small-order handling fee.",
      },
      {
        id: "delivery-slots",
        question: "Can I choose a delivery time slot?",
        answer:
          "Yes. At checkout you pick a two-hour window between 9:00 AM and 8:00 PM. Each slot is capped at 25 orders per rider, so when your preferred window is full we suggest the closest one that still works.",
      },
      {
        id: "add-items-after-order",
        question: "Can I add items to an order after it is placed?",
        answer:
          "You can add items until the order status is Picking. After that the basket is sealed so riders do not have to go back to the vendors. Open My Orders and use Add items on any order that is still being picked.",
      },
      {
        id: "track-order",
        question: "How do I track my order?",
        answer:
          "Open My Orders and select the order to see its live status: Confirmed, Picking, Out for delivery, Delivered. You also get a WhatsApp message when the rider leaves the vendor hub with your parcel.",
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns & Refunds",
    icon: Undo2,
    description: "When something is not right.",
    items: [
      {
        id: "damaged-produce",
        question: "My produce arrived wilted. What do I do?",
        answer:
          "Send a photo within 24 hours of delivery through the contact form and we will refund the affected items or replace them on your next order, whichever you prefer. You do not need to return produce.",
      },
      {
        id: "return-window",
        question: "What is the return window for other items?",
        answer:
          "You have 3 days from delivery to request a refund or exchange for anything damaged, expired, or not what you ordered. Perishable goods are covered for 24 hours; sealed packaged items get the full 3 days.",
      },
      {
        id: "change-of-mind",
        question: "Can I return something I simply changed my mind about?",
        answer:
          "For non-perishable, unopened items, yes. Return them within 3 days for a full refund or store credit. We do not collect from your home — drop them at the Marketly pickup point on Road 11, Dhanmondi.",
      },
      {
        id: "refund-timeline",
        question: "How long does a refund take?",
        answer:
          "We approve refunds within 24 hours of receiving your request. The money goes back to your original payment method, and most banks post it within 3 to 5 working days.",
      },
      {
        id: "missing-items",
        question: "My order was missing an item. Is that a refund or a replacement?",
        answer:
          "Tell us about the missing item within 24 hours and we will either add it to your next order at no cost or credit the amount to your account. Every short pick is logged so our vendor team gets the feedback.",
      },
    ],
  },
  {
    slug: "payments",
    title: "Payments & Pricing",
    icon: Wallet,
    description: "How you pay, and what you pay.",
    items: [
      {
        id: "payment-methods",
        question: "What payment methods do you accept?",
        answer:
          "Cash on delivery, bKash, Nagad, Rocket, and major credit and debit cards. You pick the method on the checkout screen, and it can be changed until the order is confirmed.",
      },
      {
        id: "no-hidden-fees",
        question: "Is there a delivery fee on top of the product price?",
        answer:
          "The total you see at checkout is the total you pay. Product prices already cover vendor and handling costs, and we never add a service fee at the last step.",
      },
      {
        id: "price-comparison",
        question: "How do your prices compare to the local bazaar?",
        answer:
          "Marketly prices sit close to walk-in bazaar rates and often come in below them for bulk staples. Vendors set their own prices, and every listing shows the unit — per kg, per piece, or per 500 g — so comparisons stay honest.",
      },
      {
        id: "fresh-pass",
        question: "Do you have a membership or subscription?",
        answer:
          "Marketly Fresh Pass gives you 5% off produce, free delivery over ৳1,500, and early access to weekend harvest boxes. It costs ৳990 a month and you can cancel any time from Account, then Security.",
      },
      {
        id: "double-charge",
        question: "Can I get a refund if I was double charged?",
        answer:
          "Yes, and we are sorry for the trouble. Send the order number and the last four digits of your card. Duplicate charges are reversed within 3 working days without you having to chase the vendor.",
      },
    ],
  },
  {
    slug: "account",
    title: "Your Account",
    icon: User,
    description: "Your Marketly profile.",
    items: [
      {
        id: "account-required",
        question: "Do I need an account to order?",
        answer:
          "You can browse and fill your cart as a guest, but you need an account to check out. It is how we attach your address, delivery slot, and order history to the delivery.",
      },
      {
        id: "change-address",
        question: "How do I change my delivery address?",
        answer:
          "Go to Account, then Addresses to add or edit a saved address. The address you pick at checkout is the one the rider uses, so please include a landmark — a nearby pharmacy, or your floor — for apartment deliveries.",
      },
      {
        id: "reset-password",
        question: "How do I reset my password?",
        answer:
          "Use Forgot password on the login screen and we will email a reset link that is valid for 60 minutes. If it does not arrive, check your spam folder or contact support and we will verify your account manually.",
      },
      {
        id: "delete-account",
        question: "Can I delete my account?",
        answer:
          "Yes, from Account, then Security. Deletion removes your profile, saved addresses, and saved payment methods. Past order records are kept for 6 months for accounting, but your name and contact details are anonymised.",
      },
      {
        id: "order-for-others",
        question: "Can I order on behalf of someone else?",
        answer:
          "Yes. Add a recipient name and phone number at checkout and the rider will call that number on arrival. The order still shows up in your own account history.",
      },
    ],
  },
  {
    slug: "products",
    title: "Products & Vendors",
    icon: Sprout,
    description: "What we source, and how we guarantee it.",
    items: [
      {
        id: "sourcing",
        question: "Where do your vegetables come from?",
        answer:
          "From our vendor network in and around Dhaka — farms in Savar and Gazipur for leafy greens and roots, and market collectors for whatever is best that morning. Every product page lists the vendor it came from.",
      },
      {
        id: "freshness-standard",
        question: "How do you decide what is fresh enough to list?",
        answer:
          "Our quality team inspects every delivery at the vendor hub. Anything that would not pass our own table is rejected and never listed. If a delivery fails inspection twice in a row, that vendor is paused.",
      },
      {
        id: "organic-claims",
        question: "Are the products organic?",
        answer:
          "Some are, and those carry an organic badge along with the vendor's certification. Anything labelled organic has a current certificate on file with us. Unlabelled products use standard farming but still go through our freshness and residue checks.",
      },
      {
        id: "out-of-stock",
        question: "What happens when a product is out of stock?",
        answer:
          "Out-of-stock items show a Notify me button that emails you when the vendor restocks. Harvest items like leafy greens usually come back within 24 to 48 hours.",
      },
      {
        id: "local-goods",
        question: "Do you sell locally made goods too?",
        answer:
          "Yes. Alongside fresh produce we stock bakery items, dairy from local dairies, and pantry staples from local millers and bakers — all sourced from vendors within the city.",
      },
    ],
  },
  {
    slug: "support",
    title: "Support & Policies",
    icon: Headset,
    description: "Getting a real person to help.",
    items: [
      {
        id: "support-hours",
        question: "When is the support center open?",
        answer:
          "Our support center answers messages and calls 24 hours a day, every day, including public holidays. Live order issues are prioritised between 8:00 AM and 10:00 PM.",
      },
      {
        id: "reach-a-person",
        question: "How do I reach a person fastest?",
        answer:
          "Use the WhatsApp line on the order card in My Orders if the issue is about a delivery in progress — it routes straight to the rider's supervisor. For anything else, the contact form is answered within a few hours.",
      },
      {
        id: "cancel-order",
        question: "Can I cancel an order?",
        answer:
          "Yes, from My Orders, as long as the status is still Confirmed or Picking. Once it is Out for delivery, message the rider or call us and we will try to redirect it, but we cannot guarantee a cancellation at that point.",
      },
      {
        id: "late-delivery",
        question: "What if my delivery is late?",
        answer:
          "If the rider is more than 90 minutes past your slot, tell us and we will credit ৳100 to your next order automatically. If the order never arrived, we refund it in full the same day.",
      },
      {
        id: "harvest-boxes",
        question: "Do you accept returns on gift hampers and harvest boxes?",
        answer:
          "Harvest boxes are perishable and cannot be returned, but every item inside is covered by the same quality promise — anything damaged or under-par is replaced on your next order. Gift hampers can be returned unopened within 3 days.",
      },
    ],
  },
];

export const allFaqItems: FaqItem[] = faqCategories.flatMap(
  (category) => category.items,
);

export const faqCategoryBySlug = (slug: string) =>
  faqCategories.find((category) => category.slug === slug);
