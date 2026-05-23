"use client";

/**
 * TtdStempel — Signature + stamp block for the bottom of formal school documents.
 *
 * Visual layers (back → front):
 *   1. Location / date text + "Kepala Sekolah," label          (normal flow)
 *   2. Stempel (school stamp PNG)  — position:absolute, z-1, rotated −12°
 *   3. TTD (principal signature)   — position:absolute, z-2, inset-0
 *   4. Name (underlined) + NIP     (normal flow, below image area)
 *
 * The stempel intentionally peeks out from the left and bottom of the TTD area
 * to simulate the look of a real rubber stamp partially overlapping a signature
 * on an official Indonesian government letter.
 *
 * When neither TTD nor stempel is available, `<TtdPlaceholder />` is shown
 * inside the image area (controlled by `showPlaceholder`, default true).
 *
 * Exports:
 *   TtdStempel        — main component
 *   TtdPlaceholder    — standalone dashed-box placeholder sub-component
 *
 * Usage:
 *   const { ttdUrl, stempelUrl } = useSekolahAssets();
 *   <TtdStempel
 *     ttdUrl={ttdUrl}
 *     stempelUrl={stempelUrl}
 *     namaKepsek="Drs. Budi Santoso, M.Pd"
 *     nipKepsek="19700101 199512 1 001"
 *     tanggal="20 Mei 2026"
 *   />
 */

import { cn } from "@/lib/utils";
import { SEKOLAH } from "@/lib/constants";
import { QRCodeSVG } from "qrcode.react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TtdStempelProps {
  /** Signed URL for the principal's signature PNG (transparent background). */
  ttdUrl?: string | null;
  /** Signed URL for the school stamp PNG (transparent background, circular). */
  stempelUrl?: string | null;
  /** Full name of the principal. Defaults to SEKOLAH.nama_kepsek. */
  namaKepsek?: string;
  /** NIP of the principal. Defaults to SEKOLAH.nip_kepsek. */
  nipKepsek?: string;
  /** City shown before the date line. Default: "Cibadak" */
  kota?: string;
  /** Full date string, e.g. "20 Mei 2026" */
  tanggal: string;
  /** Role label shown above the image area. Default: "Kepala Sekolah" */
  jabatan?: string;
  /**
   * When true (default) and no TTD is uploaded, shows a dashed placeholder
   * box with instructional text. Set to false for purely decorative contexts.
   */
  showPlaceholder?: boolean;
  /**
   * Compact mode reduces the image area height from 88px → 72px.
   * Useful for documents where vertical space is tight (e.g. SPPD attachments).
   */
  compact?: boolean;
  /** Extra Tailwind classes forwarded to the outermost wrapper div. */
  className?: string;
}

export function QrCodeTte({ qrData, compact = false }: { qrData: string, compact?: boolean }) {
  if (!qrData) return null;
  return (
    <div className="flex items-center justify-center">
      <QRCodeSVG 
        value={qrData} 
        size={compact ? 64 : 80} 
        level="H" 
        includeMargin={false} 
        className="bg-white p-1.5 rounded-md shadow-sm border border-slate-200"
      />
    </div>
  );
}

// ─── TtdPlaceholder ──────────────────────────────────────────────────────────

/**
 * TtdPlaceholder — shown inside the signature image area when no TTD PNG has
 * been uploaded yet. Guides the user to upload one via the settings page.
 */
export function TtdPlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "w-full border border-dashed border-gray-300 rounded flex items-center justify-center bg-gray-50/60",
        compact ? "h-[72px]" : "h-[88px]",
      )}
    >
      <p className="text-[9px] text-gray-400 italic text-center leading-snug px-2 select-none">
        [ Upload TTD
        <br />
        di Pengaturan ]
      </p>
    </div>
  );
}

// ─── TtdStempel ──────────────────────────────────────────────────────────────

/**
 * TtdStempel renders the complete signature block used at the bottom-right of
 * official SD Negeri 02 Cibadak letters and SK documents.
 */
export function TtdStempel({
  ttdUrl,
  stempelUrl,
  namaKepsek = SEKOLAH.nama_kepsek,
  nipKepsek = SEKOLAH.nip_kepsek,
  kota = "Cibadak",
  tanggal,
  jabatan = "Kepala Sekolah",
  showPlaceholder = true,
  compact = false,
  className,
}: TtdStempelProps) {
  /** Height of the image overlay area (TTD + stempel). */
  const imageAreaHeight = compact ? "h-[72px]" : "h-[88px]";

  const hasImages = Boolean(ttdUrl || stempelUrl);
  const showBox = !hasImages && showPlaceholder;

  return (
    /*
     * The outer div is intentionally NOT centred — callers should handle
     * alignment (e.g. wrap in `flex justify-end` or `text-right`). This keeps
     * the component composable across different document layouts.
     */
    <div
      className={cn("inline-block text-left font-serif text-[11pt]", className)}
    >
      {/* ── Row 1: location + date ──────────────────────────────────────── */}
      {/* ── Row 1: location + date ──────────────────────────────────────── */}
      {(kota || tanggal) && (
        <p className="mb-0.5 leading-snug">
          {[kota, tanggal].filter(Boolean).join(", ")}
        </p>
      )}

      {/* ── Row 2: role label ("Kepala Sekolah,") ──────────────────────── */}
      {jabatan && (
        <p className="font-semibold leading-snug mb-1">
          {jabatan.endsWith(",") ? jabatan : `${jabatan},`}
        </p>
      )}

      {/*
        ── Image overlay area ────────────────────────────────────────────
        Uses `position: relative` as the stacking context for the two
        absolutely-positioned images (stempel behind, TTD in front).
        The `overflow-visible` ensures the stempel's left/bottom bleed
        remains visible and isn't clipped.
      */}
      <div className={cn("relative w-full overflow-visible", imageAreaHeight)}>
        {/* ── Stempel (layer 1 — behind TTD) ───────────────────────────── */}
        {stempelUrl && (
          /*
           * Stempel positioning rules (spec):
           *   left: -10px  — bleeds slightly past the left edge of the block
           *   bottom: 10px — floats up from the bottom of the image area
           *   80×80px      — standard circular rubber-stamp size
           *   opacity: 0.65 — semi-transparent so the TTD remains readable
           *   rotate(-12°) — natural hand-stamp tilt
           *   z-index: 1   — sits below the TTD image
           */
          <div
            style={{
              position: "absolute",
              left: "-45px",
              bottom: "-5px",
              width: "130px",
              height: "130px",
              opacity: 0.85,
              transform: "rotate(-8deg)",
              zIndex: 1,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={stempelUrl}
              alt="Stempel SD Negeri 02 Cibadak"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
              }}
              /*
               * If the stempel image fails (expired URL), hide silently.
               * The user can refresh via useSekolahAssets().refresh().
               */
              onError={(e) => {
                (e.currentTarget.parentElement as HTMLElement).style.display =
                  "none";
              }}
            />
          </div>
        )}

        {/* ── TTD (layer 2 — in front of stempel) ─────────────────────── */}
        {ttdUrl && (
          /*
           * TTD positioning rules (spec):
           *   inset: 0     — fills the full image area height
           *   object-fit: contain — preserves aspect ratio (transparent PNG)
           *   z-index: 2   — sits above the stempel
           */
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              display: "flex",
              alignItems: "center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ttdUrl}
              alt={`Tanda tangan ${namaKepsek}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                objectPosition: "left center",
                display: "block",
              }}
              onError={(e) => {
                (e.currentTarget.parentElement as HTMLElement).style.display =
                  "none";
              }}
            />
          </div>
        )}

        {/* ── Placeholder box (when no images are available) ───────────── */}
        {showBox && (
          <div className="absolute inset-0 z-10 print:hidden">
            <TtdPlaceholder compact={compact} />
          </div>
        )}
      </div>
      {/* end image overlay area */}

      {/* ── Row 3: principal name (underlined) ─────────────────────────── */}
      <p className="font-bold underline underline-offset-2 mt-1 leading-snug">
        {namaKepsek}
      </p>

      {/* ── Row 4: NIP ─────────────────────────────────────────────────── */}
      <p className="text-[10pt] leading-snug">NIP. {nipKepsek}</p>
    </div>
  );
}
