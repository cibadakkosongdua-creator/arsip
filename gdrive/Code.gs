/**
 * ================================================================
 * ARSIP SEKOLAH — Google Apps Script
 * File: Code.gs
 *
 * CARA DEPLOY:
 * 1. Buka https://script.google.com → New Project
 * 2. Paste seluruh isi file ini
 * 3. Ubah SHARED_SECRET dengan string acak yang panjang
 * 4. Deploy → Manage Deployments → New Deployment
 *    Type: Web App
 *    Execute as: Me (akun Google sekolah)
 *    Who has access: Anyone
 * 5. Copy Web App URL → simpan di .env.local sebagai GDRIVE_APPS_SCRIPT_URL
 * ================================================================
 */

// ── KONFIGURASI ────────────────────────────────────────────────────
const CONFIG = {
  // Ganti dengan string acak panjang (min 32 karakter)
  // Generate di: https://generate-secret.vercel.app/64
  SHARED_SECRET: "GANTI_DENGAN_SECRET_TOKEN_ANDA_YANG_PANJANG",

  // Nama folder root di Google Drive Anda
  ROOT_FOLDER_NAME: "Arsip SDN 02 Cibadak",
};

// ── NAMA BULAN INDONESIA ────────────────────────────────────────────
const BULAN_ID = [
  "01-Januari", "02-Februari", "03-Maret",    "04-April",
  "05-Mei",     "06-Juni",     "07-Juli",      "08-Agustus",
  "09-September","10-Oktober", "11-November", "12-Desember",
];

// ================================================================
// ENTRY POINTS
// ================================================================

/**
 * doPost — menerima semua request dari Next.js
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // ── Auth check ──────────────────────────────────────────────
    if (!data.secret || data.secret !== CONFIG.SHARED_SECRET) {
      return jsonResponse({ success: false, error: "Unauthorized" }, 401);
    }

    // ── Route by action ─────────────────────────────────────────
    switch (data.action) {
      case "upload":
        return jsonResponse(handleUpload(data));

      case "delete":
        return jsonResponse(handleDelete(data));

      case "list":
        return jsonResponse(handleList(data));

      case "createStructure":
        return jsonResponse(handleCreateStructure());

      case "getFolderUrl":
        return jsonResponse(handleGetFolderUrl(data));

      default:
        return jsonResponse({ success: false, error: "Unknown action: " + data.action });
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

/**
 * doGet — health check endpoint
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", app: CONFIG.ROOT_FOLDER_NAME }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ================================================================
// HANDLERS
// ================================================================

/**
 * handleUpload — upload file ke Google Drive
 *
 * Request body:
 * {
 *   action: "upload",
 *   secret: "...",
 *   fileName: "SM-2026-001_Undangan Rakor BOS.pdf",
 *   fileBase64: "<base64-string>",
 *   mimeType: "application/pdf",
 *   folderPath: ["01-Surat Masuk", "2026", "05-Mei"],
 *   makePublic: true,         // default: true (view only)
 *   replaceExisting: false,   // default: false
 * }
 */
function handleUpload(data) {
  if (!data.fileName || !data.fileBase64 || !data.mimeType || !data.folderPath) {
    return { success: false, error: "Missing required fields: fileName, fileBase64, mimeType, folderPath" };
  }

  // Dapatkan atau buat folder tujuan
  const targetFolder = getOrCreateFolderPath(data.folderPath);

  // Hapus file lama dengan nama sama jika diminta
  if (data.replaceExisting) {
    const existingFiles = targetFolder.getFilesByName(data.fileName);
    while (existingFiles.hasNext()) {
      existingFiles.next().setTrashed(true);
    }
  }

  // Decode base64 → bytes → Blob
  const bytes = Utilities.base64Decode(data.fileBase64);
  const blob  = Utilities.newBlob(bytes, data.mimeType, data.fileName);

  // Buat file di Drive
  const file = targetFolder.createFile(blob);

  // Set sharing permission
  const makePublic = data.makePublic !== false; // default true
  if (makePublic) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }

  return {
    success:       true,
    fileId:        file.getId(),
    fileName:      file.getName(),
    mimeType:      file.getMimeType(),
    sizeBytes:     file.getSize(),
    viewUrl:       "https://drive.google.com/file/d/" + file.getId() + "/view",
    previewUrl:    "https://drive.google.com/file/d/" + file.getId() + "/preview",
    downloadUrl:   file.getDownloadUrl(),
    thumbnailUrl:  file.getThumbnailImage() ? "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w300" : null,
    folderUrl:     targetFolder.getUrl(),
    folderId:      targetFolder.getId(),
    createdAt:     file.getDateCreated().toISOString(),
  };
}

/**
 * handleDelete — hapus file dari Drive berdasarkan fileId
 *
 * Request: { action: "delete", secret: "...", fileId: "abc123" }
 */
function handleDelete(data) {
  if (!data.fileId) {
    return { success: false, error: "Missing fileId" };
  }
  try {
    const file = DriveApp.getFileById(data.fileId);
    file.setTrashed(true);
    return { success: true, fileId: data.fileId, message: "File dipindahkan ke Trash" };
  } catch (err) {
    return { success: false, error: "File tidak ditemukan: " + err.message };
  }
}

/**
 * handleList — list semua file dalam folder
 *
 * Request: { action: "list", secret: "...", folderPath: ["01-Surat Masuk", "2026"] }
 */
function handleList(data) {
  if (!data.folderPath) {
    return { success: false, error: "Missing folderPath" };
  }

  const folder = getFolderByPath(data.folderPath);
  if (!folder) {
    return { success: true, files: [], message: "Folder tidak ditemukan" };
  }

  const files = [];
  const iterator = folder.getFiles();
  while (iterator.hasNext()) {
    const file = iterator.next();
    files.push({
      fileId:     file.getId(),
      fileName:   file.getName(),
      mimeType:   file.getMimeType(),
      sizeBytes:  file.getSize(),
      viewUrl:    "https://drive.google.com/file/d/" + file.getId() + "/view",
      createdAt:  file.getDateCreated().toISOString(),
    });
  }

  return { success: true, files, total: files.length };
}

/**
 * handleGetFolderUrl — ambil URL folder dari path
 *
 * Request: { action: "getFolderUrl", secret: "...", folderPath: ["01-Surat Masuk"] }
 */
function handleGetFolderUrl(data) {
  if (!data.folderPath) {
    return { success: false, error: "Missing folderPath" };
  }
  const folder = getFolderByPath(data.folderPath);
  if (!folder) {
    return { success: false, error: "Folder tidak ditemukan" };
  }
  return {
    success:   true,
    folderId:  folder.getId(),
    folderUrl: folder.getUrl(),
    folderName: folder.getName(),
  };
}

/**
 * handleCreateStructure — buat seluruh struktur folder awal di Drive
 * Jalankan sekali saat setup pertama kali via doPost atau langsung di Apps Script editor.
 */
function handleCreateStructure() {
  const now = new Date();
  const year = now.getFullYear().toString();

  // ── Struktur Folder Root ─────────────────────────────────────
  const STRUCTURE = [
    // [folder_path, description]
    { path: ["01-Surat Masuk",          year, BULAN_ID[now.getMonth()]] },
    { path: ["02-Surat Keluar",         year, BULAN_ID[now.getMonth()]] },
    { path: ["03-Arsip SK",             "TA " + year + "-" + (parseInt(year)+1)] },
    { path: ["04-Arsip Vital"] },         // tanpa subdivisi tahun
    { path: ["05-SPPD",                 year, BULAN_ID[now.getMonth()]] },
    { path: ["06-Dokumentasi Kegiatan", year] },
    { path: ["07-Kepegawaian",          "PNS"] },
    { path: ["07-Kepegawaian",          "PPPK"] },
    { path: ["07-Kepegawaian",          "Honorer"] },
  ];

  const created = [];
  for (const item of STRUCTURE) {
    const folder = getOrCreateFolderPath(item.path);
    created.push({
      path: item.path.join(" / "),
      url:  folder.getUrl(),
      id:   folder.getId(),
    });
  }

  return {
    success:         true,
    message:         "Struktur folder berhasil dibuat di Google Drive",
    rootFolderName:  CONFIG.ROOT_FOLDER_NAME,
    foldersCreated:  created.length,
    folders:         created,
  };
}

// ================================================================
// FOLDER HELPERS
// ================================================================

/**
 * getRootFolder — ambil atau buat folder root
 */
function getRootFolder() {
  const folders = DriveApp.getFoldersByName(CONFIG.ROOT_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  const root = DriveApp.createFolder(CONFIG.ROOT_FOLDER_NAME);
  // Set akses ke Siapapun dengan link (view only) untuk kemudahan sharing
  root.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return root;
}

/**
 * getOrCreateFolder — cari folder berdasarkan nama di parent, buat jika tidak ada
 */
function getOrCreateFolder(parent, name) {
  const iter = parent.getFoldersByName(name);
  if (iter.hasNext()) return iter.next();
  const newFolder = parent.createFolder(name);
  return newFolder;
}

/**
 * getOrCreateFolderPath — buat nested folder dari array path
 * ["01-Surat Masuk", "2026", "05-Mei"] → membuat 3 level folder
 */
function getOrCreateFolderPath(pathArray) {
  let current = getRootFolder();
  for (const segment of pathArray) {
    if (!segment || segment.trim() === "") continue;
    current = getOrCreateFolder(current, segment.trim());
  }
  return current;
}

/**
 * getFolderByPath — cari folder tanpa membuat yang baru
 * Return null jika tidak ditemukan
 */
function getFolderByPath(pathArray) {
  let current = getRootFolder();
  for (const segment of pathArray) {
    const iter = current.getFoldersByName(segment.trim());
    if (!iter.hasNext()) return null;
    current = iter.next();
  }
  return current;
}

// ================================================================
// UTILITIES
// ================================================================

function jsonResponse(obj, statusCode) {
  const output = ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}

/**
 * testCreateStructure — jalankan langsung dari Apps Script editor untuk test
 * Pilih fungsi ini lalu klik Run (▶)
 */
function testCreateStructure() {
  const result = handleCreateStructure();
  Logger.log(JSON.stringify(result, null, 2));
}

/**
 * testUpload — test upload file dummy
 */
function testUpload() {
  const testData = {
    fileName:   "test-surat.txt",
    fileBase64: Utilities.base64Encode("Ini adalah isi surat test dari Apps Script"),
    mimeType:   "text/plain",
    folderPath: ["01-Surat Masuk", "2026", "05-Mei"],
    makePublic: true,
  };
  const result = handleUpload(testData);
  Logger.log(JSON.stringify(result, null, 2));
}
