"use client";

/**
 * LenisProvider — Disabled for dashboard layouts.
 * Dashboard uses overflow-auto on <main>, not window scroll.
 * Smooth scrolling handled via CSS scroll-behavior in globals.css.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
