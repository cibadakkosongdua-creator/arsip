// ================================================================
// APP CONSTANTS — Sumber tunggal semua konstanta
// ================================================================

export const APP_NAME = "Arsip.";
export const APP_TAGLINE = "Enterprise Edition";
export const APP_DESCRIPTION = "Sistem Manajemen Persuratan & Pengarsipan";

// Sekolah — nanti akan diganti dengan data real dari DB (tabel sekolah_info)
// Isi field yang masih placeholder sesuai data sekolah yang benar
export const SEKOLAH = {
  nama: "SD Negeri 02 Cibadak",
  npsn: "20000001", // Ganti dengan NPSN asli dari Data Pokok Dikdasmen
  alamat: "Jl. Raya Cibadak No. 02, Kec. Cibadak",
  kota: "Kab. Sukabumi",
  kode_pos: "43351",
  telepon: "(0266) 532253", // Ganti dengan nomor telepon asli sekolah
  email: "sdn2cbd@yahoo.co.id",
  nama_kepsek: "HARYANTI, S.Pd.SD., M.M.", // Ganti dengan nama kepsek asli
  nip_kepsek: "19700101 199512 1 001", // Ganti dengan NIP kepsek asli
  kode_surat: "SD.02",
};

export const APP_URL = "https://arsip.sdn02cibadak.sch.id"; // Base URL for QR codes and links

// ─── Helper: tahun ajaran berdasarkan bulan sekarang ─────────────────────────
// Tahun ajaran baru dimulai Juli. Contoh: Jun 2026 → "2025/2026", Jul 2026 → "2026/2027"
export function getTahunAjaran(date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1-12
  return month >= 7 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

// ─── Helper: daftar tahun ajaran untuk select option ─────────────────────────
export function getTahunAjaranOptions(count = 4): string[] {
  const current = new Date();
  const base =
    current.getMonth() + 1 >= 7
      ? current.getFullYear()
      : current.getFullYear() - 1;
  return Array.from({ length: count }, (_, i) => `${base - 1 + i}/${base + i}`);
}

// ─── Helper: format tanggal Indonesia ───────────────────────────────────────
export function formatTanggalID(
  dateStr: string | Date,
  opts?: Intl.DateTimeFormatOptions,
): string {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat(
    "id-ID",
    opts ?? {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  ).format(new Date(dateStr));
}

// ─── Helper: generate ID lokal ────────────────────────────────────────────────
export function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

// Navigasi Sidebar (sumber tunggal — dipakai sidebar & command palette)
export const NAV_GROUPS = [
  {
    label: "Persuratan",
    items: [
      {
        title: "Surat Masuk",
        href: "/surat-masuk",
        icon: "Mail",
        color: "text-blue-500",
        badgeKey: "perlu_disposisi",
      },
      {
        title: "Surat Keluar",
        href: "/surat-keluar",
        icon: "Send",
        color: "text-amber-500",
        badgeKey: null,
      },
      {
        title: "Tunjuk Silang",
        href: "/tunjuk-silang",
        icon: "GitMerge",
        color: "text-violet-500",
        badgeKey: null,
      },
      {
        title: "Buku Ekspedisi",
        href: "/ekspedisi",
        icon: "Truck",
        color: "text-orange-500",
        badgeKey: null,
      },
    ],
  },
  {
    label: "Arsip",
    items: [
      {
        title: "Arsip SK",
        href: "/arsip-sk",
        icon: "FileText",
        color: "text-purple-500",
        badgeKey: null,
      },
      {
        title: "Arsip Vital",
        href: "/arsip-vital",
        icon: "ShieldAlert",
        color: "text-red-500",
        badgeKey: null,
      },
      {
        title: "Klasifikasi",
        href: "/klasifikasi",
        icon: "FolderOpen",
        color: "text-slate-500",
        badgeKey: null,
      },
    ],
  },
  {
    label: "SDM",
    items: [
      {
        title: "Kepegawaian",
        href: "/kepegawaian",
        icon: "Users",
        color: "text-teal-500",
        badgeKey: null,
      },
      {
        title: "Perjalanan Dinas",
        href: "/sppd",
        icon: "Plane",
        color: "text-indigo-500",
        badgeKey: null,
      },
    ],
  },
  {
    label: "Alat Bantu",
    items: [
      {
        title: "Generator Surat",
        href: "/generator",
        icon: "Printer",
        color: "text-emerald-500",
        badgeKey: null,
      },
      {
        title: "Dokumentasi",
        href: "/dokumentasi",
        icon: "Images",
        color: "text-pink-500",
        badgeKey: null,
      },
    ],
  },
] as const;

// Kode Klasifikasi ANRI
export const KODE_KLASIFIKASI = [
  {
    kode: "005",
    label: "005 — Undangan/Rapat",
    desc: "Undangan, Edaran, Rapat",
    color: "slate",
  },
  {
    kode: "421.2",
    label: "421.2 — Pendidikan Dasar",
    desc: "Kurikulum, Mutasi Siswa, PPDB",
    color: "blue",
  },
  {
    kode: "800",
    label: "800 — Kepegawaian",
    desc: "SK, Cuti, Mutasi Guru, NUPTK",
    color: "emerald",
  },
  {
    kode: "900",
    label: "900 — Keuangan",
    desc: "SPJ BOS, Kwitansi, Laporan",
    color: "amber",
  },
] as const;

// Generator Surat — jenis surat yang dikelompokkan
export const KATEGORI_SURAT_GENERATOR = [
  {
    id: "kesiswaan",
    label: "Kesiswaan & Akademik",
    items: [
      { value: "aktif", label: "SK Aktif Belajar (Siswa)", desc: "Untuk syarat Beasiswa PIP, KJP, atau pendaftaran lomba." },
      { value: "mutasi", label: "SK Pindah/Mutasi Sekolah", desc: "Surat keterangan pindah masuk atau pindah keluar." },
      { value: "skl", label: "Surat Keterangan Lulus (SKL)", desc: "Dokumen kelulusan sementara sebelum ijazah terbit." },
      { value: "panggilan", label: "Surat Panggilan Orang Tua", desc: "Surat resmi panggilan orang tua terkait kedisiplinan." },
      { value: "undangan_rapat", label: "Undangan Rapat Wali Murid", desc: "Undangan resmi untuk rapat komite, sosialisasi, atau pembagian raport." },
    ]
  },
  {
    id: "kepegawaian",
    label: "Kepegawaian (PTK)",
    items: [
      { value: "aktif_mengajar", label: "SK Aktif Mengajar (Guru)", desc: "Syarat pemberkasan sertifikasi atau tunjangan." },
      { value: "tugas_dinas", label: "Surat Tugas Dinas", desc: "Surat penugasan untuk kegiatan KKG, MGMP, atau Bimtek." },
    ]
  },
  {
    id: "kedinasan",
    label: "Kedinasan & Umum",
    items: [
      { value: "tppk", label: "SK Tim Pencegahan Kekerasan (TPPK)", desc: "Surat Keputusan resmi pembentukan tim TPPK sekolah." },
      { value: "tugas_kolektif", label: "SK Panitia / Tugas Kolektif", desc: "Buat susunan kepanitiaan / tugas kolektif dari database guru (Berita Acara & Daftar Hadir)." },
      { value: "kuasa_pip", label: "Surat Kuasa Pencairan PIP", desc: "Surat kuasa kolektif untuk pencairan dana PIP di bank." },
      { value: "surat_pengantar", label: "Surat Pengantar Dokumen", desc: "Surat pengantar untuk pengiriman berkas ke Dinas Pendidikan / instansi lain." },
      { value: "berita_acara", label: "Berita Acara Kegiatan / Rapat", desc: "Template resmi untuk mencatat hasil keputusan rapat atau kegiatan sekolah." },
    ]
  }
] as const;

// Status colors — terpadu di seluruh aplikasi
export const STATUS_CONFIG = {
  // Surat Masuk
  Baru: {
    label: "Baru",
    class:
      "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-200/50 dark:border-blue-800/50",
  },
  Diproses: {
    label: "Diproses",
    class:
      "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/50",
  },
  Selesai: {
    label: "Selesai",
    class:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50",
  },
  // Surat Keluar
  Terkirim: {
    label: "Terkirim",
    class:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50",
  },
  "Menunggu TTD Kepala Sekolah": {
    label: "Draft",
    class:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/50",
  },
  // Arsip SK
  Aktif: {
    label: "Aktif",
    class:
      "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-200/50 dark:border-purple-800/50",
  },
  "Arsip Terpusat": {
    label: "Arsip",
    class:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/50",
  },
  "Tidak Aktif": {
    label: "Nonaktif",
    class:
      "bg-red-500/15 text-red-600 dark:text-red-400 border-red-200/50 dark:border-red-800/50",
  },
  // SPPD
  Cair: {
    label: "Cair",
    class:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50",
  },
  Menunggu: {
    label: "Menunggu",
    class:
      "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/50",
  },
  Draf: {
    label: "Draf",
    class:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/50",
  },
  // Pegawai
  PNS: {
    label: "PNS",
    class:
      "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-200/50 dark:border-blue-800/50",
  },
  PPPK: {
    label: "PPPK",
    class:
      "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-200/50 dark:border-teal-800/50",
  },
  Honorer: {
    label: "Honorer",
    class:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/50",
  },
  // Prioritas
  Tinggi: {
    label: "Penting",
    class:
      "bg-red-500/15 text-red-600 dark:text-red-400 border-red-200/50 dark:border-red-800/50",
  },
  Normal: {
    label: "Normal",
    class:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/50",
  },
} as const;

// Level Arsip Vital
export const VITAL_LEVEL_CONFIG = {
  "Top Secret": {
    class: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-300/50",
  },
  Confidential: {
    class:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-300/50",
  },
  Restricted: {
    class:
      "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300/50",
  },
  Internal: {
    class:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-300/50",
  },
} as const;

// Kondisi Dokumen
export const KONDISI_CONFIG = {
  "Sangat Baik": { class: "text-emerald-600 dark:text-emerald-400" },
  Baik: { class: "text-blue-600 dark:text-blue-400" },
  Kusam: { class: "text-amber-600 dark:text-amber-400" },
  Rusak: { class: "text-red-600 dark:text-red-400" },
} as const;

// Vault PIN (baca dari env, fallback ke "1234" saat development)
export const VAULT_PIN = process.env.NEXT_PUBLIC_VAULT_PIN ?? "1234";
