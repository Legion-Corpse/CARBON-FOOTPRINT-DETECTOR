import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carbon Baseline",
  description:
    "Understand what actually moves your carbon footprint — with sources and ranges, not fake-precise numbers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4">
          <header className="flex items-center justify-between py-5">
            <Link href="/" className="text-sm font-semibold tracking-tight">
              🌱 Carbon Baseline
            </Link>
            <span className="text-xs text-muted-foreground">
              sources &amp; ranges, not fake precision
            </span>
          </header>
          <main className="flex-1 pb-16">{children}</main>
        </div>
      </body>
    </html>
  );
}
