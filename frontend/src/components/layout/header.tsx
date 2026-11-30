import Link from "next/link";
import Image from "next/image";
import Logo from "../../../public/assets/images/header/marketly-logo.webp";
import { SearchBar } from "@/components/layout/search-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { MobileNav } from "@/components/layout/mobile-nav";
import CartSheet from "@/components/layout/cart-sheet";
import { ThemeToggle } from "@/components/layout/theme-toggle";

import UserDropdown from "./user-dropdown";

export function Header() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="bg-transparent">
        <div className="container flex items-center gap-4 py-4 lg:gap-10 lg:py-5">
          <MobileNav />

          <Link
            href="/"
            aria-label="Marketly home"
            className="w-42 h-13 flex shrink-0 items-center gap-2"
          >
            <Image
              src={Logo}
              alt="Marketly Logo"
              priority
              className="transition-[filter] duration-300 dark:invert dark:hue-rotate-180"
            />
          </Link>

          <div className="hidden flex-1 md:flex justify-center">
            <SearchBar className="max-w-150" />
          </div>

          <div className="ml-auto flex items-center gap-2 lg:gap-6">
            <ThemeToggle />

            <CartSheet />

            <UserDropdown />
          </div>
        </div>
        <div className="container pb-4 md:hidden">
          <SearchBar />
        </div>
      </div>

      <NavBar />
    </header>
  );
}
