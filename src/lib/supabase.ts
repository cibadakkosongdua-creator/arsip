/**
 * Supabase Client Library
 * arsip/src/lib/supabase.ts
 *
 * Dua client:
 * 1. createBrowserClient  → untuk "use client" components (browser-side)
 * 2. createServerClient   → untuk Server Actions / Route Handlers (server-side)
 *
 * Install: npm install @supabase/supabase-js @supabase/ssr
 */

import { createBrowserClient as _createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

// ─── Environment Variables ──────────────────────────────────────────────────
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "[Supabase] NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY harus diisi di file .env.local",
  );
}

// ─── Browser Client (Singleton) ─────────────────────────────────────────────
// Gunakan ini di dalam komponen "use client" atau hooks.
let _browserClient: ReturnType<typeof _createBrowserClient<Database>> | null =
  null;

export function getSupabase() {
  if (!_browserClient) {
    _browserClient = _createBrowserClient<Database>(
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
    );
  }
  return _browserClient;
}

// ─── Alias pendek ─────────────────────────────────────────────────────────
// Gunakan: import { supabase } from "@/lib/supabase"
export const supabase = getSupabase();

/**
 * db() — returns supabase client typed as `any` to bypass strict Database generics.
 * Gunakan ini ketika TypeScript complain tentang column names yang tidak cocok
 * dengan tipe Database yang di-generate manual.
 * Setelah generate tipe otomatis dengan: `npx supabase gen types typescript`,
 * tidak perlu lagi menggunakan db() — bisa langsung pakai getSupabase().
 */
export function db(): any {
  return getSupabase();
}

// ─── Helper: format rupiah ───────────────────────────────────────────────────
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ─── Helper: format tanggal Indonesia ───────────────────────────────────────
export function formatTanggalID(
  dateStr: string | Date | null | undefined,
): string {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ─── Helper: format tanggal pendek ──────────────────────────────────────────
export function formatTanggalPendek(
  dateStr: string | Date | null | undefined,
): string {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── RPC: Cek duplikat nomor surat masuk ────────────────────────────────────
const rpc = (supabase as any).rpc.bind(supabase);

export async function cekDuplikatSuratMasuk(nomor: string): Promise<boolean> {
  const { data, error } = await rpc("fn_cek_duplikat_surat_masuk", {
    p_nomor: nomor,
  });
  if (error) return false;
  return data as boolean;
}

// ─── RPC: Suggest kode klasifikasi berdasarkan perihal ──────────────────────
export async function suggestKodeKlasifikasi(perihal: string) {
  const { data, error } = await rpc("fn_suggest_kode_klasifikasi", {
    p_perihal: perihal,
  });
  if (error || !data || !data[0]) return null;
  return data[0] as { kode: string; label: string; confidence: number };
}

// ─── RPC: Get tunjuk silang untuk sebuah dokumen ────────────────────────────
export async function getTunjukSilang(docId: string, docType: string) {
  const { data, error } = await rpc("fn_get_tunjuk_silang", {
    p_doc_id: docId,
    p_doc_type: docType,
  });
  if (error) return [];
  return data ?? [];
}

// ─── Query: Dashboard Stats (dari vw_dashboard_stats) ───────────────────────
export async function getDashboardStats() {
  const { data, error } = await supabase
    .from("vw_dashboard_stats")
    .select("*")
    .single();
  if (error) return null;
  return data;
}

// ─── Query: Aktivitas Terbaru (dari vw_aktivitas_terbaru) ───────────────────
export async function getAktivitasTerbaru(limit = 8) {
  const { data, error } = await supabase
    .from("vw_aktivitas_terbaru")
    .select("*")
    .limit(limit);
  if (error) return [];
  return data ?? [];
}
