/**
 * ================================================================
 * Google Drive Client Library
 * arsip/src/lib/gdrive.ts
 *
 * Semua komunikasi ke Google Drive melalui Apps Script Web App.
 * Selalu gunakan dari Server-side (API Routes), BUKAN dari "use client" komponen.
 * ================================================================
 */

// ─── Tipe Response dari Apps Script ─────────────────────────────────────────

export interface GDriveUploadResult {
  success:      boolean;
  fileId:       string;
  fileName:     string;
  mimeType:     string;
  sizeBytes:    number;
  viewUrl:      string;         // untuk iframe preview
  previewUrl:   string;         // embed preview
  downloadUrl:  string;
  thumbnailUrl: string | null;
  folderUrl:    string;
  folderId:     string;
  createdAt:    string;
}

export interface GDriveFileItem {
  fileId:    string;
  fileName:  string;
  mimeType:  string;
  sizeBytes: number;
  viewUrl:   string;
  createdAt: string;
}

export interface GDriveListResult {
  success: boolean;
  files:   GDriveFileItem[];
  total:   number;
  message?: string;
}

export interface GDriveFolderResult {
  success:    boolean;
  folderId:   string;
  folderUrl:  string;
  folderName: string;
}

export interface GDriveStructureResult {
  success:        boolean;
  message:        string;
  rootFolderName: string;
  foldersCreated: number;
  folders:        { path: string; url: string; id: string }[];
}

// ─── Nama Bulan Indonesia ─────────────────────────────────────────────────────

const BULAN_ID = [
  "01-Januari", "02-Februari", "03-Maret",     "04-April",
  "05-Mei",     "06-Juni",     "07-Juli",       "08-Agustus",
  "09-September","10-Oktober", "11-November",  "12-Desember",
] as const;

// ─── Folder Path Generator ────────────────────────────────────────────────────

type ModulType =
  | "surat-masuk"
  | "surat-keluar"
  | "arsip-sk"
  | "arsip-vital"
  | "sppd"
  | "dokumentasi"
  | "kepegawaian";

interface FolderOptions {
  /** Tahun (default: tahun sekarang) */
  year?: number;
  /** Bulan 1-12 (default: bulan sekarang) */
  month?: number;
  /** Untuk Arsip SK: Tahun Ajaran misal "2025-2026" */
  tahunAjaran?: string;
  /** Untuk Kepegawaian: Status pegawai ("PNS" | "PPPK" | "Honorer") */
  statusKepegawaian?: string;
  /** Untuk Kepegawaian: Nama + NIP folder per pegawai */
  pegawaiFolderName?: string;
  /** Untuk Dokumentasi: Nama kegiatan */
  namaKegiatan?: string;
}

/**
 * getFolderPath — generate folder path array berdasarkan modul dan opsi.
 *
 * Contoh:
 *   getFolderPath("surat-masuk")
 *   → ["01-Surat Masuk", "2026", "05-Mei"]
 *
 *   getFolderPath("kepegawaian", { statusKepegawaian: "PNS", pegawaiFolderName: "Ahmad Riyadi - 19850315201001004" })
 *   → ["07-Kepegawaian", "PNS", "Ahmad Riyadi - 19850315201001004"]
 */
export function getFolderPath(modul: ModulType, options: FolderOptions = {}): string[] {
  const now   = new Date();
  const year  = (options.year  ?? now.getFullYear()).toString();
  const month = options.month  ?? now.getMonth() + 1;
  const bulan = BULAN_ID[month - 1];

  switch (modul) {
    case "surat-masuk":
      return ["01-Surat Masuk", year, bulan];

    case "surat-keluar":
      return ["02-Surat Keluar", year, bulan];

    case "arsip-sk": {
      const ta = options.tahunAjaran
        ?? `TA ${year}-${parseInt(year) + 1}`;
      return ["03-Arsip SK", ta];
    }

    case "arsip-vital":
      return ["04-Arsip Vital"]; // flat, no year

    case "sppd":
      return ["05-SPPD", year, bulan];

    case "dokumentasi": {
      const kegiatan = options.namaKegiatan ?? bulan;
      return ["06-Dokumentasi Kegiatan", year, kegiatan];
    }

    case "kepegawaian": {
      const status = options.statusKepegawaian ?? "Honorer";
      const base   = ["07-Kepegawaian", status];
      if (options.pegawaiFolderName) {
        base.push(options.pegawaiFolderName);
      }
      return base;
    }
  }
}

/**
 * buildPegawaiFolderName — buat nama folder pegawai dari nama + NIP.
 * Format: "Ahmad Riyadi - 19850315201001004"
 * NIP boleh null untuk Honorer.
 */
export function buildPegawaiFolderName(nama: string, nip?: string | null): string {
  if (!nip || nip === "-") return nama;
  const nipClean = nip.replace(/\s+/g, "");
  return `${nama} - ${nipClean}`;
}

/**
 * buildFileName — buat nama file yang informatif dan unik.
 * Format: "SM-2026-001_Undangan-Rakor-BOS.pdf"
 */
export function buildFileName(kodeAgenda: string, perihal: string, ext: string): string {
  const perihalSlug = perihal
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);
  return `${kodeAgenda}_${perihalSlug}.${ext}`;
}

// ─── Core API Call ─────────────────────────────────────────────────────────────

const APPS_SCRIPT_URL = process.env.GDRIVE_APPS_SCRIPT_URL;
const APPS_SCRIPT_SECRET = process.env.GDRIVE_SECRET;

/**
 * callAppsScript — internal: kirim request ke Apps Script Web App.
 * HANYA dipanggil dari server-side (API Routes).
 */
async function callAppsScript<T = unknown>(payload: Record<string, unknown>): Promise<T> {
  if (!APPS_SCRIPT_URL) {
    throw new Error("[GDrive] GDRIVE_APPS_SCRIPT_URL belum diset di .env.local");
  }
  if (!APPS_SCRIPT_SECRET) {
    throw new Error("[GDrive] GDRIVE_SECRET belum diset di .env.local");
  }

  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: APPS_SCRIPT_SECRET,
      ...payload,
    }),
    // Apps Script kadang butuh waktu, set timeout 30s
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    throw new Error(`[GDrive] Apps Script responded with status ${res.status}`);
  }

  const data = await res.json();
  if (!data.success) {
    throw new Error(`[GDrive] ${data.error ?? "Unknown error from Apps Script"}`);
  }

  return data as T;
}

// ─── Public API Functions ──────────────────────────────────────────────────────

/**
 * uploadToGDrive — upload File object ke Google Drive.
 *
 * @param file        - File object dari FormData
 * @param fileName    - Nama file di Drive (gunakan buildFileName)
 * @param folderPath  - Array folder path (gunakan getFolderPath)
 * @returns           - Upload result dengan viewUrl, fileId, dll
 */
export async function uploadToGDrive(
  file: File,
  fileName: string,
  folderPath: string[],
  options?: { replaceExisting?: boolean; makePublic?: boolean },
): Promise<GDriveUploadResult> {
  // Validasi ukuran file (max 45MB — Apps Script limit 50MB, buffer 5MB)
  const MAX_SIZE_BYTES = 45 * 1024 * 1024;
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error(`File terlalu besar (${(file.size / 1024 / 1024).toFixed(1)} MB). Maksimum 45MB.`);
  }

  // Convert File → base64
  const buffer = await file.arrayBuffer();
  const base64 = Buffer.from(buffer).toString("base64");

  return callAppsScript<GDriveUploadResult>({
    action:          "upload",
    fileName,
    fileBase64:      base64,
    mimeType:        file.type || "application/octet-stream",
    folderPath,
    replaceExisting: options?.replaceExisting ?? false,
    makePublic:      options?.makePublic      ?? true,
  });
}

/**
 * deleteFromGDrive — hapus file dari Drive berdasarkan fileId.
 */
export async function deleteFromGDrive(fileId: string): Promise<{ success: boolean; message: string }> {
  return callAppsScript({ action: "delete", fileId });
}

/**
 * listGDriveFolder — list semua file di sebuah folder path.
 */
export async function listGDriveFolder(folderPath: string[]): Promise<GDriveListResult> {
  return callAppsScript<GDriveListResult>({ action: "list", folderPath });
}

/**
 * getGDriveFolderUrl — ambil URL folder (untuk tampilan di UI).
 */
export async function getGDriveFolderUrl(folderPath: string[]): Promise<GDriveFolderResult> {
  return callAppsScript<GDriveFolderResult>({ action: "getFolderUrl", folderPath });
}

/**
 * createGDriveStructure — buat seluruh struktur folder awal.
 * Panggil sekali saat setup awal melalui /api/gdrive/setup.
 */
export async function createGDriveStructure(): Promise<GDriveStructureResult> {
  return callAppsScript<GDriveStructureResult>({ action: "createStructure" });
}

// ─── Utility: Format ukuran file ────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * isGDriveUrl — cek apakah string adalah URL Google Drive valid.
 */
export function isGDriveUrl(url: string): boolean {
  return url.startsWith("https://drive.google.com/");
}

/**
 * getGDriveEmbedUrl — convert view URL ke embed URL untuk iframe preview.
 * Input:  "https://drive.google.com/file/d/ABC123/view"
 * Output: "https://drive.google.com/file/d/ABC123/preview"
 */
export function getGDriveEmbedUrl(viewUrl: string): string {
  return viewUrl.replace("/view", "/preview");
}

/**
 * extractFileIdFromUrl — ekstrak file ID dari URL Google Drive.
 */
export function extractFileIdFromUrl(url: string): string | null {
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}
