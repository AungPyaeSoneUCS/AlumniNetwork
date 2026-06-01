import type { Metadata } from "next";
import "./globals.css";

import Providers from "@/components/providers";
import Nav from "@/components/nav";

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
      <body>
        <Providers>
          <Nav />
          <main className="min-h-screen bg-neutral-100 p-1">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}