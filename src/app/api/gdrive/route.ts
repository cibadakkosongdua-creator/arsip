/**
 * ================================================================
 * Next.js API Route — Google Drive Proxy
 * arsip/src/app/api/gdrive/route.ts
 *
 * Semua request upload/delete/list dari frontend melewati sini.
 * Apps Script URL & Secret TIDAK pernah terekspos ke browser.
 * ================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import {
  uploadToGDrive,
  deleteFromGDrive,
  listGDriveFolder,
  getGDriveFolderUrl,
  createGDriveStructure,
  getFolderPath,
  buildFileName,
  buildPegawaiFolderName,
} from "@/lib/gdrive";

// ─── Tipe request action ──────────────────────────────────────────────────────

type GDriveAction = "upload" | "delete" | "list" | "getFolderUrl" | "setup";

// ─── POST handler (semua operasi Drive) ──────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    // ── UPLOAD: FormData dengan file ──────────────────────────────
    if (contentType.includes("multipart/form-data")) {
      return handleUpload(req);
    }

    // ── Operasi lain: JSON body ───────────────────────────────────
    const body = await req.json();
    const action: GDriveAction = body.action;

    switch (action) {
      case "delete":
        return handleDelete(body);
      case "list":
        return handleList(body);
      case "getFolderUrl":
        return handleGetFolderUrl(body);
      case "setup":
        return handleSetup();
      default:
        return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("[API/gdrive] Error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// ─── GET handler (health check) ───────────────────────────────────────────────

export async function GET() {
  const configured = !!(process.env.GDRIVE_APPS_SCRIPT_URL && process.env.GDRIVE_SECRET);
  return NextResponse.json({
    status:      configured ? "configured" : "not-configured",
    message:     configured
      ? "Google Drive integration siap digunakan"
      : "GDRIVE_APPS_SCRIPT_URL dan GDRIVE_SECRET belum diset",
  });
}

// ================================================================
// HANDLERS
// ================================================================

/**
 * handleUpload — terima file dari browser, kirim ke Drive via Apps Script.
 *
 * FormData fields yang diperlukan:
 *   file       — File object
 *   modul      — "surat-masuk" | "surat-keluar" | "arsip-sk" | "arsip-vital" | "sppd" | "dokumentasi" | "kepegawaian"
 *   kodeAgenda — ID unik surat, e.g., "SM-2026-001"
 *   perihal    — Perihal surat (dipakai untuk nama file)
 *   [optional] tahunAjaran        — untuk modul arsip-sk
 *   [optional] statusKepegawaian  — untuk modul kepegawaian
 *   [optional] pegawaiNama        — untuk modul kepegawaian
 *   [optional] pegawaiNip         — untuk modul kepegawaian
 *   [optional] namaKegiatan       — untuk modul dokumentasi
 */
async function handleUpload(req: NextRequest) {
  const formData  = await req.formData();
  const file      = formData.get("file") as File | null;
  const modul     = formData.get("modul") as string | null;
  const kodeAgenda= formData.get("kodeAgenda") as string | null;
  const perihal   = formData.get("perihal") as string | null;

  // Validasi
  if (!file)       return NextResponse.json({ success: false, error: "Field 'file' wajib ada" }, { status: 400 });
  if (!modul)      return NextResponse.json({ success: false, error: "Field 'modul' wajib ada" }, { status: 400 });
  if (!kodeAgenda) return NextResponse.json({ success: false, error: "Field 'kodeAgenda' wajib ada" }, { status: 400 });
  if (!perihal)    return NextResponse.json({ success: false, error: "Field 'perihal' wajib ada" }, { status: 400 });

  // Tentukan ekstensi file
  const ext = getExtension(file.type, file.name);

  // Buat nama file yang rapi
  const fileName = buildFileName(kodeAgenda, perihal, ext);

  // Tentukan folder path berdasarkan modul
  const folderPath = getFolderPath(modul as Parameters<typeof getFolderPath>[0], {
    tahunAjaran:       formData.get("tahunAjaran") as string | undefined,
    statusKepegawaian: formData.get("statusKepegawaian") as string | undefined,
    pegawaiFolderName: buildPegawaiFolderName(
      formData.get("pegawaiNama") as string ?? "",
      formData.get("pegawaiNip") as string ?? null,
    ),
    namaKegiatan:      formData.get("namaKegiatan") as string | undefined,
  });

  // Upload ke Drive
  const result = await uploadToGDrive(file, fileName, folderPath);

  return NextResponse.json(result);
}

/**
 * handleDelete — hapus file dari Drive.
 * Body: { action: "delete", fileId: "abc123" }
 */
async function handleDelete(body: { fileId?: string }) {
  if (!body.fileId) {
    return NextResponse.json({ success: false, error: "Field 'fileId' wajib ada" }, { status: 400 });
  }
  const result = await deleteFromGDrive(body.fileId);
  return NextResponse.json(result);
}

/**
 * handleList — list file di folder.
 * Body: { action: "list", folderPath: ["01-Surat Masuk", "2026"] }
 */
async function handleList(body: { folderPath?: string[] }) {
  if (!body.folderPath) {
    return NextResponse.json({ success: false, error: "Field 'folderPath' wajib ada" }, { status: 400 });
  }
  const result = await listGDriveFolder(body.folderPath);
  return NextResponse.json(result);
}

/**
 * handleGetFolderUrl — ambil URL folder.
 * Body: { action: "getFolderUrl", folderPath: ["01-Surat Masuk"] }
 */
async function handleGetFolderUrl(body: { folderPath?: string[] }) {
  if (!body.folderPath) {
    return NextResponse.json({ success: false, error: "Field 'folderPath' wajib ada" }, { status: 400 });
  }
  const result = await getGDriveFolderUrl(body.folderPath);
  return NextResponse.json(result);
}

/**
 * handleSetup — buat struktur folder awal di Drive.
 * Panggil sekali saat setup. Body: { action: "setup" }
 */
async function handleSetup() {
  const result = await createGDriveStructure();
  return NextResponse.json(result);
}

// ─── Utility ──────────────────────────────────────────────────────────────────

function getExtension(mimeType: string, fileName: string): string {
  const mimeMap: Record<string, string> = {
    "application/pdf":       "pdf",
    "image/jpeg":            "jpg",
    "image/png":             "png",
    "image/webp":            "webp",
    "image/gif":             "gif",
    "image/tiff":            "tiff",
    "application/msword":    "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "text/plain":            "txt",
  };

  if (mimeMap[mimeType]) return mimeMap[mimeType];

  // Fallback: ambil dari nama file
  const parts = fileName.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "bin";
}
