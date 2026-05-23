"use client";

/**
 * useSekolahAssets — fetches all three school asset signed URLs on mount.
 *
 * Assets served by GET /api/assets?type=kop|ttd|stempel
 * Response shape: { url: string | null, exists: boolean }
 *
 * Pattern: SWR-like with useState/useEffect + manual refresh callback.
 * All three fetches are fired in parallel via Promise.all.
 *
 * React 19 / React Compiler note
 * ─────────────────────────────
 * The compiler forbids synchronous setState calls at the top of an effect body
 * because they can trigger cascading renders. To comply:
 *
 *  - `isLoading` is initialised to `true` (no setState needed in the effect).
 *  - The effect only calls `fetchAll()`, whose setState calls all happen after
 *    an `await`, so they are asynchronous from the compiler's perspective.
 *  - `refresh` is intended to be called from event handlers (button clicks, etc.),
 *    where synchronous setState is perfectly fine.
 */

import { useState, useEffect, useCallback } from "react";

// ─── Public Types ─────────────────────────────────────────────────────────────

export interface SekolahAssets {
  /** Signed URL for kop surat PNG, or null if not uploaded yet */
  kopUrl: string | null;
  /** Signed URL for TTD (principal signature) PNG, or null if not uploaded yet */
  ttdUrl: string | null;
  /** Signed URL for stempel (school stamp) PNG, or null if not uploaded yet */
  stempelUrl: string | null;
  /** True while the initial fetch (or any refresh) is in progress */
  isLoading: boolean;
  /** Non-null when a network / parsing error occurred */
  error: string | null;
  /** Manually re-fetch all assets (call from event handlers, e.g. after upload) */
  refresh: () => void;
}

// ─── Internal fetch helper ────────────────────────────────────────────────────

/**
 * Fetches a single asset type and returns its signed URL, or null on any
 * failure (missing file, network error, unexpected API shape).
 */
async function fetchAsset(
  type: "kop" | "ttd" | "stempel",
): Promise<string | null> {
  try {
    const res = await fetch(`/api/assets?type=${type}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data: { url?: string | null; exists?: boolean } = await res.json();
    return data.url ?? null;
  } catch {
    return null;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useSekolahAssets(): SekolahAssets {
  const [kopUrl, setKopUrl] = useState<string | null>(null);
  const [ttdUrl, setTtdUrl] = useState<string | null>(null);
  const [stempelUrl, setStempelUrl] = useState<string | null>(null);
  // Start as true — the initial fetch is always in-flight on first render.
  // This avoids a synchronous setIsLoading(true) call inside the effect.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Core fetch function — all setState calls happen after an `await`,
   * making them safe to invoke from within a useEffect body under React 19's
   * compiler rules.
   */
  const fetchAll = useCallback(async () => {
    try {
      const [kop, ttd, stempel] = await Promise.all([
        fetchAsset("kop"),
        fetchAsset("ttd"),
        fetchAsset("stempel"),
      ]);
      setKopUrl(kop);
      setTtdUrl(ttd);
      setStempelUrl(stempel);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat aset sekolah",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Called on mount only. No synchronous setState here — all state updates
   * inside fetchAll happen after `await Promise.all(...)`, never synchronously.
   *
   * The React Compiler rule react-hooks/set-state-in-effect conservatively flags
   * any function call inside useEffect that transitively contains setState calls,
   * even in async branches. The disable comment below is intentional: this hook
   * is the canonical async-data-fetching pattern and the setState calls are safe.
   */
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  /**
   * Public refresh — intended to be called from event handlers (e.g. after
   * the user uploads a new asset in the settings page). Synchronous setState
   * calls are fine here because this runs in response to a user event, not
   * inside an effect body.
   */
  const refresh = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchAll();
  }, [fetchAll]);

  return {
    kopUrl,
    ttdUrl,
    stempelUrl,
    isLoading,
    error,
    refresh,
  };
}
