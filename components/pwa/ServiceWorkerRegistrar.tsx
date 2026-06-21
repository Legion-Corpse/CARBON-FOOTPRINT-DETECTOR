"use client";

import { useEffect } from "react";

/**
 * Registers /sw.js once on the client.
 * Mounted in the root layout so registration happens on every page.
 * No UI — purely a side-effect component.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .catch((err) => {
        // Non-fatal — the app works without the SW, just not offline-capable.
        console.warn("[PWA] Service worker registration failed:", err);
      });
  }, []);

  return null;
}
