/**
 * API Route — Informasi Sekolah
 * GET  /api/sekolah → ambil data dari sekolah_info (fallback ke constants)
 * PUT  /api/sekolah → update data di sekolah_info
 */

import { NextRequest, NextResponse } from "next/server";
import { SEKOLAH } from "@/lib/constants";

// Kolom yang boleh di-update dari frontend
const ALLOWED_FIELDS = [
  "nama",
  "npsn",
  "nss",
  "alamat",
  "kota",
  "kode_pos",
  "telepon",
  "email",
  "website",
  "nama_kepsek",
  "nip_kepsek",
  "jabatan_kepsek",
  "kode_surat",
] as const;

type AllowedField = (typeof ALLOWED_FIELDS)[number];

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET() {
  // Jika Supabase belum dikonfigurasi, kembalikan data dari constants
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json({
      success: true,
      data: SEKOLAH,
      source: "constants",
    });
  }

  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    const { data, error } = await supabase
      .from("sekolah_info")
      .select("*")
      .single();

    if (error || !data) {
      // Fallback ke constants jika tabel kosong atau error
      return NextResponse.json({
        success: true,
        data: SEKOLAH,
        source: "constants",
      });
    }

    return NextResponse.json({ success: true, data, source: "database" });
  } catch {
    return NextResponse.json({
      success: true,
      data: SEKOLAH,
      source: "constants",
    });
  }
}

// ─── PUT ──────────────────────────────────────────────────────────────────────

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    // Validasi field yang dikirim
    const updatePayload: Partial<Record<AllowedField, string>> = {};
    for (const field of ALLOWED_FIELDS) {
      if (field in body && typeof body[field] === "string") {
        const val = body[field].trim();
        updatePayload[field] = val;
      }
    }

    // Validasi wajib
    if (!updatePayload.nama)
      return NextResponse.json(
        { error: "Nama sekolah wajib diisi" },
        { status: 400 },
      );
    if (!updatePayload.nama_kepsek)
      return NextResponse.json(
        { error: "Nama kepala sekolah wajib diisi" },
        { status: 400 },
      );
    if (!updatePayload.kode_surat)
      return NextResponse.json(
        { error: "Kode surat wajib diisi" },
        { status: 400 },
      );

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      // Mode demo — tidak ada DB, balas sukses tapi tidak menyimpan
      return NextResponse.json({
        success: true,
        data: updatePayload,
        message:
          "Data disimpan (mode demo — sambungkan Supabase untuk penyimpanan permanen)",
        demo: true,
      });
    }

    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    // Fetch ID baris pertama (singleton — hanya 1 baris)
    const { data: existing } = await supabase
      .from("sekolah_info")
      .select("id")
      .limit(1)
      .maybeSingle();

    let data;
    let error;

    if (existing?.id) {
      // UPDATE — wajib pakai .eq() agar Supabase tidak error
      ({ data, error } = await supabase
        .from("sekolah_info")
        .update({ ...updatePayload, updated_at: new Date().toISOString() })
        .eq("id", existing.id)
        .select()
        .single());
    } else {
      // INSERT jika tabel masih kosong (setup awal)
      ({ data, error } = await supabase
        .from("sekolah_info")
        .insert({ ...updatePayload })
        .select()
        .single());
    }

    if (error) throw new Error(error.message);

    return NextResponse.json({
      success: true,
      data,
      message: "Informasi sekolah berhasil disimpan!",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
