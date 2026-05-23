/**
 * API Route — Aset Sekolah (Kop, TTD, Stempel)
 * arsip/src/app/api/assets/route.ts
 *
 * GET  /api/assets?type=kop|ttd|stempel  → signed URL (1 jam)
 * POST /api/assets                        → upload + update sekolah_info
 */

import { NextRequest, NextResponse } from "next/server";

// ─── Konfigurasi ──────────────────────────────────────────────────────────────

const BUCKET = "sekolah-assets";

const ASSET_PATHS: Record<string, string> = {
  kop:     "kop/kop-surat.png",
  ttd:     "ttd/ttd-kepsek.png",
  stempel: "stempel/stempel-sekolah.png",
};

const ALLOWED_MIME: Record<string, string[]> = {
  kop:     ["image/png", "image/jpeg", "image/webp"],
  ttd:     ["image/png", "image/webp"],
  stempel: ["image/png", "image/webp"],
};

const MAX_SIZE: Record<string, number> = {
  kop:     5 * 1024 * 1024,  // 5MB
  ttd:     1 * 1024 * 1024,  // 1MB
  stempel: 2 * 1024 * 1024,  // 2MB
};

// ─── In-memory cache untuk signed URL (per-type, expire < 55 menit) ──────────

const urlCache: Record<string, { url: string; expiresAt: number }> = {};

// ─── GET — kembalikan signed URL ──────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");

  if (!type || !ASSET_PATHS[type]) {
    return NextResponse.json(
      { error: "Parameter 'type' tidak valid. Gunakan: kop | ttd | stempel" },
      { status: 400 },
    );
  }

  // Cek cache — jika masih valid, langsung kembalikan
  const cached = urlCache[type];
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json({ url: cached.url, cached: true });
  }

  try {
    // Import Supabase service role client (server-side only)
    const { createClient } = await import("@supabase/supabase-js");
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    const filePath = ASSET_PATHS[type];

    // Cek apakah file ada
    const { data: files } = await supabaseAdmin.storage
      .from(BUCKET)
      .list(filePath.split("/")[0]);

    const fileName = filePath.split("/")[1];
    const exists = files?.some((f) => f.name === fileName);

    if (!exists) {
      return NextResponse.json({ url: null, exists: false });
    }

    // Buat signed URL (1 jam = 3600 detik)
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUrl(filePath, 3600);

    if (error || !data?.signedUrl) {
      throw new Error(error?.message ?? "Gagal membuat signed URL");
    }

    // Simpan ke cache (expire 55 menit untuk buffer 5 menit)
    urlCache[type] = {
      url: data.signedUrl,
      expiresAt: Date.now() + 55 * 60 * 1000,
    };

    return NextResponse.json({ url: data.signedUrl, exists: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ─── POST — upload file + update sekolah_info ────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const type = formData.get("type") as string | null;
    const file = formData.get("file") as File | null;

    // Validasi
    if (!type || !ASSET_PATHS[type]) {
      return NextResponse.json({ error: "Field 'type' tidak valid" }, { status: 400 });
    }
    if (!file) {
      return NextResponse.json({ error: "Field 'file' wajib ada" }, { status: 400 });
    }

    // Validasi MIME type
    if (!ALLOWED_MIME[type].includes(file.type)) {
      return NextResponse.json(
        { error: `Format tidak didukung untuk ${type}. Gunakan: ${ALLOWED_MIME[type].join(", ")}` },
        { status: 400 },
      );
    }

    // Validasi ukuran
    if (file.size > MAX_SIZE[type]) {
      const maxMB = (MAX_SIZE[type] / 1024 / 1024).toFixed(0);
      return NextResponse.json(
        { error: `File terlalu besar. Maksimum ${maxMB}MB untuk ${type}` },
        { status: 400 },
      );
    }

    const { createClient } = await import("@supabase/supabase-js");
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    // Konversi File → ArrayBuffer → Uint8Array
    const buffer = await file.arrayBuffer();
    const filePath = ASSET_PATHS[type];

    // Upload ke Supabase Storage (upsert = replace jika sudah ada)
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Upload gagal: ${uploadError.message}`);
    }

    // Hapus cache agar signed URL di-refresh
    delete urlCache[type];

    // Update sekolah_info (simpan nama kolom sesuai tipe)
    const columnMap: Record<string, string> = {
      kop:     "kop_surat_path",
      ttd:     "ttd_kepsek_path",
      stempel: "stempel_path",
    };

    await supabaseAdmin
      .from("sekolah_info")
      .update({ [columnMap[type]]: filePath })
      .neq("id", "00000000-0000-0000-0000-000000000000"); // update semua (singleton)

    return NextResponse.json({
      success: true,
      type,
      path: filePath,
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} berhasil diupload!`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ─── DELETE — hapus aset ──────────────────────────────────────────────────────

export async function DELETE(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");
  if (!type || !ASSET_PATHS[type]) {
    return NextResponse.json({ error: "Parameter 'type' tidak valid" }, { status: 400 });
  }

  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    await supabaseAdmin.storage.from(BUCKET).remove([ASSET_PATHS[type]]);

    delete urlCache[type];

    const columnMap: Record<string, string> = {
      kop:     "kop_surat_path",
      ttd:     "ttd_kepsek_path",
      stempel: "stempel_path",
    };

    await supabaseAdmin
      .from("sekolah_info")
      .update({ [columnMap[type]]: null })
      .neq("id", "00000000-0000-0000-0000-000000000000");

    return NextResponse.json({ success: true, message: `${type} berhasil dihapus` });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
