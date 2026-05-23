"use client";

/**
 * KopSurat — Kop surat (letterhead) component for formal school documents.
 *
 * Two rendering modes:
 *   1. Image mode   — when `kopUrl` is provided, renders the uploaded PNG kop.
 *                     The PNG typically includes its own decorative border.
 *   2. Text mode    — fallback when no PNG is uploaded yet; renders a fully
 *                     composed text-based letterhead that matches the official
 *                     SD Negeri 02 Cibadak layout with a thick double bottom
 *                     border + thin separator line.
 *
 * Loading state is handled by the exported `KopSuratSkeleton` component.
 *
 * Usage:
 *   const { kopUrl, isLoading } = useSekolahAssets();
 *   <KopSurat kopUrl={kopUrl} isLoading={isLoading} />
 */

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { SEKOLAH } from "@/lib/constants";

// ─── Types ────────────────────────────────────────────────────────────────────

interface KopSuratProps {
  /** Signed URL for the kop surat PNG (from useSekolahAssets). Pass null / undefined to show text fallback. */
  kopUrl?: string | null;
  /** When true, renders the shimmer skeleton placeholder instead of any content. */
  isLoading?: boolean;
  /** Extra Tailwind classes forwarded to the outer wrapper. */
  className?: string;
}

// ─── Main Component ───────────────────────────────────────────────────────────

/**
 * KopSurat renders the school letterhead at the top of any formal document.
 *
 * - While `isLoading` is true            → `<KopSuratSkeleton />`
 * - When `kopUrl` resolves to a URL      → image mode
 * - When `kopUrl` is null / undefined    → text-based fallback mode
 */
export function KopSurat({ kopUrl, isLoading, className }: KopSuratProps) {
  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return <KopSuratSkeleton className={className} />;
  }

  // ── Image mode — actual PNG kop uploaded ───────────────────────────────────
  if (kopUrl) {
    return (
      <div className={cn("w-full", className)}>
        {/*
          Using a plain <img> here instead of next/image because:
          1. The src is a dynamic Supabase signed URL (external, rotates hourly).
          2. next/image would require remotePatterns config for every Supabase region.
          3. This component is purely print-oriented — LCP optimisation is irrelevant.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={kopUrl}
          alt={`Kop Surat ${SEKOLAH.nama}`}
          className="w-full h-auto object-contain block"
          /*
           * If the signed URL has expired or the image fails to load, hide the
           * broken-image icon silently. The consumer should call refresh() to
           * get a fresh signed URL when this happens.
           */
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
    );
  }

  // ── Text fallback mode — no PNG uploaded yet ───────────────────────────────
  return (
    <div className={cn("w-full", className)}>
      {/*
        Outer row: logo placeholder | centred school info | NPSN badge
        Bottom border uses the standard thick double-rule + thin separator
        that appears on Indonesian government letterheads.
      */}
      <div className="flex items-center justify-between pb-3">
        {/* Left — logo placeholder (shown until the school uploads a proper logo) */}
        <div
          aria-label="Logo Sekolah (belum diunggah)"
          className="w-20 h-20 border-2 border-dashed border-gray-400 flex items-center justify-center bg-gray-50 shrink-0 rounded-sm"
        >
          <span className="text-[8px] text-gray-400 text-center leading-snug px-1 select-none">
            Logo
            <br />
            Sekolah
          </span>
        </div>

        {/* Centre — official school hierarchy text block */}
        <div className="flex-1 text-center font-serif leading-tight px-4">
          <p className="text-sm font-semibold tracking-wide">
            Pemerintah Kabupaten Sukabumi
          </p>
          <p className="text-sm font-semibold tracking-wide">
            Dinas Pendidikan
          </p>
          <p className="text-xl font-black uppercase tracking-wide mt-0.5">
            {SEKOLAH.nama}
          </p>
          <p className="text-xs mt-1 text-gray-700">
            {SEKOLAH.alamat}, Kode Pos {SEKOLAH.kode_pos}
          </p>
          <p className="text-xs text-gray-700">
            Telp: {SEKOLAH.telepon}&nbsp;&nbsp;|&nbsp;&nbsp;Email:{" "}
            {SEKOLAH.email}
          </p>
        </div>

        {/* Right — NPSN badge */}
        <div className="w-20 text-center shrink-0 self-center">
          <p className="text-[8px] font-bold uppercase tracking-widest text-gray-500">
            NPSN
          </p>
          <p className="text-sm font-black text-gray-800">{SEKOLAH.npsn}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton Placeholder ─────────────────────────────────────────────────────

interface KopSuratSkeletonProps {
  className?: string;
}

/**
 * KopSuratSkeleton — animated shimmer placeholder shown while the asset URLs
 * are being fetched from /api/assets. Mirrors the visual structure of the
 * text-based fallback so the layout doesn't shift when content loads.
 */
export function KopSuratSkeleton({ className }: KopSuratSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat kop surat…"
      className={cn("w-full pb-3", className)}
    >
      <div className="flex items-center gap-4">
        {/* Logo placeholder shimmer */}
        <Skeleton className="w-20 h-20 shrink-0 rounded-sm" />

        {/* Text block shimmer — mirrors the 5 lines of the text kop */}
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-3 w-1/2 mx-auto" />
          <Skeleton className="h-3 w-2/5 mx-auto" />
          <Skeleton className="h-5 w-3/4 mx-auto mt-1" />
          <Skeleton className="h-2.5 w-1/2 mx-auto mt-1" />
          <Skeleton className="h-2.5 w-2/5 mx-auto" />
        </div>

        {/* NPSN badge shimmer */}
        <div className="w-20 space-y-1.5 shrink-0 text-center">
          <Skeleton className="h-2 w-10 mx-auto" />
          <Skeleton className="h-4 w-14 mx-auto" />
        </div>
      </div>
    </div>
  );
}
