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
          <div className="flex min-h-screen flex-col">
            {/* Navigation */}
            <Nav />

            {/* Page Content */}
            <main className="flex-1 p-1">
              {children}
            </main>

            {/* Footer */}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}