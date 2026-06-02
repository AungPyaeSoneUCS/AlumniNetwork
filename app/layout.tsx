// file: app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";

import Providers from "@/components/providers";
import Nav from "@/components/nav";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Alumni Network",
  description: "Modern alumni social network",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-neutral-100">
        <Providers>
          <Nav />

          <main className="bg-neutral-100 p-1">
            {children}
          </main>

          <Footer />
        </Providers>
      </body>
    </html>
  );
}