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
          <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}