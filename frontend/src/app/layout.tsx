import type { Metadata } from "next";
import { Lato, Quicksand } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import StoreProvider from "@/redux/provider";
import { AuthProvider } from "@/context/auth-context";
import { CartProvider } from "@/context/cart-context";
import { ThemeProvider } from "@/context/theme-context";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  display: "swap",
  variable: "--font-sans",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Marketly | Online Grocery & Mart",
  description:
    "Fresh groceries and everyday essentials, delivered to your door.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${lato.variable} ${quicksand.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("marketly-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
          }}
        />
      </head>
      <body className="--font-sans flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <StoreProvider>
            <AuthProvider>
              <CartProvider>
                <AppShell header={<Header />} footer={<Footer />}>
                  {children}
                </AppShell>
              </CartProvider>
            </AuthProvider>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
