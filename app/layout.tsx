import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ServiceWorkerRegistrar } from "@/components/pwa/ServiceWorkerRegistrar";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#2d6a4f",
};

export const metadata: Metadata = {
  title: "Carbon Baseline",
  description:
    "Understand what actually moves your carbon footprint — with sources and ranges, not fake-precise numbers.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Carbon Baseline",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="min-h-screen antialiased">
        <ServiceWorkerRegistrar />
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4">
          <header className="flex items-center justify-between py-5">
            <Link href="/" className="text-sm font-semibold tracking-tight">
              🌱 Carbon Baseline
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                href="/pods"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Pods
              </Link>
              <span className="text-xs text-muted-foreground">
                sources &amp; ranges, not fake precision
              </span>
            </nav>
          </header>
          <main className="flex-1 pb-16">{children}</main>
        </div>
      </body>
    </html>
  );
}
