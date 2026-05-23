# Setup Google Drive via Google Apps Script

## Struktur Folder di Google Drive

Setelah setup, Google Drive kamu akan terlihat seperti ini:

```
📁 Arsip SDN 02 Cibadak          ← ROOT (dibuat otomatis)
├── 📁 01-Surat Masuk
│   └── 📁 2026
│       ├── 📁 05-Mei
│       ├── 📁 06-Juni
│       └── ...
├── 📁 02-Surat Keluar
│   └── 📁 2026
│       └── 📁 05-Mei
├── 📁 03-Arsip SK
│   ├── 📁 TA 2025-2026
│   │   ├── SK-TGS-001_Pembagian-Tugas.pdf
│   │   └── SK-PAN-002_Panitia-PPDB.pdf
│   └── 📁 TA 2026-2027
├── 📁 04-Arsip Vital
│   ├── VTL-001_SHM-Tanah-Wakaf.pdf
│   └── VTL-002_Akta-Pendirian.pdf
├── 📁 05-SPPD
│   └── 📁 2026
│       └── 📁 05-Mei
├── 📁 06-Dokumentasi Kegiatan
│   └── 📁 2026
│       ├── 📁 Upacara Hari Guru 2025
│       └── 📁 Rakor BOS Tahap I
└── 📁 07-Kepegawaian
    ├── 📁 PNS
    │   ├── 📁 Drs. Budi Santoso - 197001011995121001
    │   └── 📁 Ahmad Riyadi - 198503152010011004
    ├── 📁 PPPK
    │   └── 📁 Siti Nurhaliza - 199011222015042002
    └── 📁 Honorer
        ├── 📁 Ujang Koswara
        └── 📁 Herman Mulyadi
```

> **Catatan:** Foto profil guru/pegawai **TIDAK** disimpan di Google Drive.
> Foto profil menggunakan **Supabase Storage** (bucket `avatars`).

---

## Step 1 — Buat Google Apps Script

1. Login dengan **akun Google sekolah** (bukan akun pribadi!)
2. Buka [script.google.com](https://script.google.com)
3. Klik **New Project**
4. Hapus kode default di editor
5. Copy-paste seluruh isi file **`Code.gs`** dari folder ini
6. Ubah nilai `SHARED_SECRET` di baris pertama:
   ```javascript
   SHARED_SECRET: "ISI_SECRET_KAMU_DI_SINI_MINIMAL_32_KARAKTER",
   ```
   Generate secret di: [https://generate-secret.vercel.app/64](https://generate-secret.vercel.app/64)
7. Ubah `ROOT_FOLDER_NAME` jika nama sekolahnya berbeda
8. Simpan project (Ctrl+S), beri nama misal: **"Arsip API"**

---

## Step 2 — Test Script (sebelum deploy)

1. Di editor Apps Script, pilih fungsi **`testCreateStructure`** dari dropdown
2. Klik tombol **Run ▶**
3. Jika ini pertama kali, Google akan minta izin akses ke Drive → klik **Allow**
4. Lihat hasil di tab **Execution log** di bawah
5. Buka Google Drive kamu — folder `Arsip SDN 02 Cibadak` akan muncul dengan semua subfolder!

---

## Step 3 — Deploy sebagai Web App

1. Klik tombol **Deploy** (kanan atas) → **New Deployment**
2. Pilih type: **Web App**
3. Konfigurasi:
   - **Description**: `Arsip API v1`
   - **Execute as**: `Me` (akun Google sekolah — penting!)
   - **Who has access**: `Anyone` (Next.js perlu akses tanpa login Google)
4. Klik **Deploy**
5. Copy **Web App URL** yang muncul:
   ```
   https://script.google.com/macros/s/AKfycbXXXXXXXXXXXXXXXXX/exec
   ```
6. Simpan URL ini untuk Step 4

> ⚠️ **Penting:** Setiap kali kamu **edit** Code.gs, kamu harus buat **New Deployment** baru
> (bukan update yang lama) agar perubahan aktif. URL akan berubah.

---

## Step 4 — Konfigurasi Next.js

1. Copy file `.env.local.example` menjadi `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Isi variabel Google Drive di `.env.local`:
   ```bash
   # URL dari Step 3
   GDRIVE_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfycb.../exec
   
   # Secret yang sama dengan di Code.gs
   GDRIVE_SECRET=secret_kamu_yang_sama_dengan_di_code_gs
   ```

3. Restart development server:
   ```bash
   npm run dev
   ```

---

## Step 5 — Inisialisasi Folder di Drive

Setelah Next.js running, jalankan perintah setup untuk membuat semua folder di Drive:

**Opsi A — via curl (terminal):**
```bash
curl -X POST http://localhost:3000/api/gdrive \
  -H "Content-Type: application/json" \
  -d '{"action": "setup"}'
```

**Opsi B — via browser:**
Buka `http://localhost:3000/api/gdrive` → akan ada status page.

**Response sukses:**
```json
{
  "success": true,
  "message": "Struktur folder berhasil dibuat di Google Drive",
  "foldersCreated": 9,
  "folders": [
    { "path": "01-Surat Masuk / 2026 / 05-Mei", "url": "https://drive.google.com/..." },
    ...
  ]
}
```

---

## Step 6 — Setup Supabase Storage untuk Foto Profil

Foto profil guru/pegawai tetap menggunakan Supabase Storage:

1. Buka Supabase Dashboard → **Storage**
2. Klik **New Bucket**:
   - Name: `avatars`
   - Public bucket: ✅ (ya, agar foto bisa ditampilkan)
   - File size limit: 5 MB
   - Allowed MIME types: `image/jpeg, image/png, image/webp`
3. Klik **Save**

---

## Cara Upload di Code (contoh dari halaman Kepegawaian)

```typescript
// Di komponen React (client-side):
async function handleUploadFotoSurat(file: File, pegawai: Pegawai) {
  const formData = new FormData();
  formData.append("file",              file);
  formData.append("modul",             "kepegawaian");
  formData.append("kodeAgenda",        `KEP-${pegawai.id}`);
  formData.append("perihal",           `Berkas ${pegawai.nama}`);
  formData.append("statusKepegawaian", pegawai.status_kepegawaian);
  formData.append("pegawaiNama",       pegawai.nama);
  formData.append("pegawaiNip",        pegawai.nip ?? "");

  const res = await fetch("/api/gdrive", {
    method: "POST",
    body: formData,
  });

  const result = await res.json();
  if (result.success) {
    // Simpan result.viewUrl ke Supabase DB (kolom file_url)
    await supabase.from("pegawai").update({ file_url: result.viewUrl }).eq("id", pegawai.id);
    toast.success("Berkas berhasil diupload ke Google Drive!");
  }
}
```

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `Unauthorized` error | Cek `GDRIVE_SECRET` di `.env.local` sama persis dengan `CONFIG.SHARED_SECRET` di Code.gs |
| `GDRIVE_APPS_SCRIPT_URL belum diset` | Isi `.env.local` dan restart server |
| File tidak muncul di Drive | Cek Apps Script execution log untuk error |
| `Script function not found` | Pastikan nama fungsi di Code.gs tidak diubah |
| Timeout error | File terlalu besar atau koneksi lambat. Coba lagi atau compress file |
| Apps Script minta izin ulang | Buat New Deployment setelah grant permission |

---

## Batasan (Limitations)

| Batasan | Nilai | Catatan |
|---------|-------|---------|
| Ukuran file max | 45 MB | Apps Script limit 50MB, buffer 5MB |
| Eksekusi max | 6 menit | Cukup untuk file normal |
| Quota upload/hari | 10 GB | Google Drive quota (cukup untuk sekolah) |
| Request/detik | Tidak ada limit ketat | Tapi jangan spam bersamaan |

---

## Untuk Vercel Production

Tambahkan semua environment variables yang sama di:
**Vercel Dashboard → Project → Settings → Environment Variables**

```
GDRIVE_APPS_SCRIPT_URL  = https://script.google.com/...
GDRIVE_SECRET           = secret_kamu
NEXT_PUBLIC_SUPABASE_URL = ...
NEXT_PUBLIC_SUPABASE_ANON_KEY = ...
SUPABASE_SERVICE_ROLE_KEY = ...
NEXT_PUBLIC_VAULT_PIN = xxxx
```
