"use client";

import { useEffect, useCallback } from "react";
import { driver, DriveStep, Config } from "driver.js";
import "driver.js/dist/driver.css";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

// ─── Aurora-themed Driver.js styles ─────────────────────────────────────────
// Injected once on mount — overrides default driver.js popover styles
const AURORA_DRIVER_CSS = `
  .driver-popover {
    background: var(--popover) !important;
    border: 1px solid oklch(0.527 0.154 159.5 / 0.3) !important;
    border-radius: 1rem !important;
    box-shadow: 0 25px 50px -12px oklch(0.527 0.154 159.5 / 0.25),
                0 0 0 1px oklch(0.527 0.154 159.5 / 0.1) !important;
    color: var(--foreground) !important;
    font-family: var(--font-sans), sans-serif !important;
    max-width: 340px !important;
    padding: 1.25rem !important;
  }
  .driver-popover-title {
    font-size: 0.9375rem !important;
    font-weight: 700 !important;
    color: var(--foreground) !important;
    margin-bottom: 0.375rem !important;
  }
  .driver-popover-description {
    font-size: 0.8125rem !important;
    color: var(--muted-foreground) !important;
    line-height: 1.6 !important;
  }
  .driver-popover-progress-text {
    font-size: 0.75rem !important;
    color: var(--muted-foreground) !important;
  }
  .driver-popover-navigation-btns {
    gap: 0.5rem !important;
    margin-top: 1rem !important;
  }
  .driver-popover-next-btn,
  .driver-popover-prev-btn,
  .driver-popover-done-btn {
    border-radius: 0.5rem !important;
    font-size: 0.8125rem !important;
    font-weight: 600 !important;
    padding: 0.4rem 0.875rem !important;
    transition: all 0.15s ease !important;
    background: oklch(0.527 0.154 159.5) !important;
    border: none !important;
    color: #fff !important;
  }
  .driver-popover-prev-btn {
    background: var(--secondary) !important;
    color: var(--secondary-foreground) !important;
  }
  .driver-popover-close-btn {
    color: var(--muted-foreground) !important;
  }
  .driver-overlay {
    background: rgba(0,0,0,0.5) !important;
  }
`;

// ─── Tour Steps ───────────────────────────────────────────────────────────────

const DASHBOARD_STEPS: DriveStep[] = [
  {
    element: "[data-tour='aurora-hero']",
    popover: {
      title: "🌟 Aurora Hero Banner",
      description:
        "Panel selamat datang dengan jam real-time, partikel animasi, dan pintasan navigasi cepat ke modul utama.",
      side: "bottom",
      align: "start",
    },
  },
  {
    element: "[data-tour='stat-cards']",
    popover: {
      title: "📊 Statistik Aktivitas",
      description:
        "Ringkasan jumlah surat masuk, keluar, pegawai aktif, dan status berkas. Klik kartu untuk langsung menuju halaman terkait.",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='sidebar']",
    popover: {
      title: "🗂️ Navigasi Sidebar",
      description:
        "Akses semua modul portal dari sini: Surat Masuk, Surat Keluar, Kepegawaian, Generator Dokumen, dan lainnya.",
      side: "right",
    },
  },
  {
    element: "[data-tour='search-navbar']",
    popover: {
      title: "🔍 Pencarian Cepat (⌘K)",
      description:
        "Gunakan Command Palette untuk navigasi super cepat ke halaman mana pun. Mendukung suara via ikon mikrofon!",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='theme-toggle']",
    popover: {
      title: "🌙 Mode Gelap / Terang",
      description:
        "Ganti tema tampilan antara Light Mode dan Dark Mode sesuai preferensi Anda.",
      side: "bottom",
      align: "end",
    },
  },
];

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useDashboardTour() {
  const start = useCallback(() => {
    // Inject styles once
    if (!document.getElementById("aurora-driver-css")) {
      const style = document.createElement("style");
      style.id = "aurora-driver-css";
      style.textContent = AURORA_DRIVER_CSS;
      document.head.appendChild(style);
    }

    const driverObj = driver({
      showProgress: true,
      animate: true,
      smoothScroll: true,
      allowClose: true,
      overlayOpacity: 0.55,
      stagePadding: 8,
      stageRadius: 12,
      progressText: "Langkah {{current}} dari {{total}}",
      nextBtnText: "Lanjut →",
      prevBtnText: "← Kembali",
      doneBtnText: "Selesai ✓",
      steps: DASHBOARD_STEPS,
    } as Config);

    driverObj.drive();
  }, []);

  return { start };
}

// ─── TourButton — floating trigger ───────────────────────────────────────────

export function TourButton() {
  const { start } = useDashboardTour();

  return (
    <Button
      onClick={start}
      size="sm"
      variant="outline"
      className="gap-2 rounded-full border-primary/30 text-primary hover:bg-primary/5 text-xs font-semibold shadow-sm"
      data-tour="tour-btn"
    >
      <Sparkles className="w-3.5 h-3.5" />
      Panduan Tour
    </Button>
  );
}
