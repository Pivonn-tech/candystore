import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { ErrorBoundary } from "@/components/error-boundary";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const displayFont = Baloo_2({
  variable: "--font-display",
  subsets: ["latin"],
});

const bodyFont = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Candy Store",
  description: "Professional candy ordering and admin management app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full app-body">
        <ErrorBoundary>
          <CartProvider>
            <SiteHeader />
            {children}
            <footer className="site-footer">
              <div className="shell">
                <p>Candy Store</p>
                <p>Customer support ready for delivery and pickup orders.</p>
              </div>
            </footer>
          </CartProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
