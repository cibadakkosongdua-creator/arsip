/**
 * TypeScript Types — Supabase Database Schema
 * arsip/src/lib/types.ts
 *
 * Di-generate manual sesuai schema.sql.
 * Setelah project live, generate otomatis dengan:
 *   npx supabase gen types typescript --project-id <id> > src/lib/types.ts
 */

// ─── ENUMS ────────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "kepala_sekolah" | "operator" | "viewer";
export type StatusPegawai = "PNS" | "PPPK" | "Honorer";
export type KondisiDokumen = "Sangat Baik" | "Baik" | "Kusam" | "Rusak";
export type LevelVital = "Top Secret" | "Confidential" | "Restricted" | "Internal";
export type PrioritasSurat = "Tinggi" | "Normal";
export type StatusSuratMasuk = "Baru" | "Diproses" | "Selesai";
export type StatusSuratKeluar = "Terkirim" | "Menunggu TTD Kepala Sekolah";
export type StatusArsipSK = "Aktif" | "Arsip Terpusat" | "Tidak Aktif";
export type StatusSPPD = "Draf" | "Menunggu" | "Cair";
export type JenisHubunganSilang = "Tindak Lanjut" | "Balasan" | "Lampiran" | "Referensi";
export type JenisDocument = "surat_masuk" | "surat_keluar" | "arsip_sk" | "sppd";

// ─── TABLE TYPES ─────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  full_name: string;
  nip: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SekolahInfo {
  id: string;
  nama: string;
  npsn: string | null;
  nss: string | null;
  alamat: string | null;
  kota: string | null;
  kode_pos: string | null;
  telepon: string | null;
  email: string | null;
  website: string | null;
  nama_kepsek: string | null;
  nip_kepsek: string | null;
  jabatan_kepsek: string | null;
  kode_surat: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pegawai {
  id: string;
  nama: string;
  nip: string | null;
  nuptk: string | null;
  golongan: string | null;
  tmt_golongan: string | null;    // ISO date string
  jabatan: string;
  status_kepegawaian: StatusPegawai;
  mata_pelajaran: string | null;
  kelengkapan_berkas: number;
  foto_initials: string | null;
  foto_url: string | null;
  tempat_lahir: string | null;
  tanggal_lahir: string | null;   // ISO date string
  jenis_kelamin: "L" | "P" | null;
  pendidikan_terakhir: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SuratMasuk {
  id: string;
  kode_agenda: string | null;
  nomor_surat: string;
  perihal: string;
  asal_surat: string;
  tanggal_surat: string | null;   // ISO date
  tanggal_terima: string;         // ISO date
  status: StatusSuratMasuk;
  prioritas: PrioritasSurat;
  kode_klasifikasi: string;
  file_url: string | null;
  file_type: "pdf" | "image" | null;
  catatan: string | null;
  disposisi_kepada: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SuratKeluar {
  id: string;
  kode_agenda: string | null;
  nomor_surat: string;
  perihal: string;
  tujuan: string;
  tanggal_surat: string;          // ISO date
  status: StatusSuratKeluar;
  kode_klasifikasi: string;
  file_url: string | null;
  catatan: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArsipSK {
  id: string;
  kode_sk: string | null;
  nomor_sk: string;
  tentang: string;
  tanggal_ditetapkan: string;     // ISO date
  status: StatusArsipSK;
  tahun_ajaran: string | null;
  penandatangan_nama: string | null;
  penandatangan_nip: string | null;
  penandatangan_jabatan: string | null;
  file_url: string | null;
  qr_code_url: string | null;
  tte_hash: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArsipVital {
  id: string;
  kode_vital: string | null;
  nama_dokumen: string;
  tahun_terbit: string | null;
  lokasi_fisik: string;
  kondisi: KondisiDokumen;
  level_keamanan: LevelVital;
  file_url: string | null;
  catatan: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SPPD {
  id: string;
  kode_sppd: string | null;
  pegawai_id: string | null;
  pegawai_nama: string;
  pegawai_jabatan: string | null;
  pegawai_nip: string | null;
  tujuan: string;
  keperluan: string | null;
  tanggal_berangkat: string;      // ISO date
  tanggal_kembali: string | null; // ISO date
  nominal_uang_harian: number;
  nominal_transport: number;
  nominal_total: number;          // generated column
  beban_anggaran: string | null;
  nomor_surat_tugas: string | null;
  status: StatusSPPD;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DokumentasiKegiatan {
  id: string;
  judul: string;
  tanggal_kegiatan: string;       // ISO date
  tags: string[];
  foto_urls: string[];
  thumbnail_url: string | null;
  color_gradient: string | null;
  catatan: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TunjukSilang {
  id: string;
  source_type: JenisDocument;
  source_id: string;
  source_nomor: string | null;
  source_perihal: string | null;
  target_type: JenisDocument;
  target_id: string;
  target_nomor: string | null;
  target_perihal: string | null;
  tipe_hubungan: JenisHubunganSilang;
  keterangan: string | null;
  created_by: string | null;
  created_at: string;
}

export interface GeneratorLog {
  id: string;
  jenis_surat: "tppk" | "panggilan" | "aktif" | "mutasi";
  form_data: Record<string, unknown>;
  nomor_surat: string | null;
  file_url: string | null;
  created_by: string | null;
  created_at: string;
}

// ─── VIEW TYPES ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  total_surat_masuk: number;
  surat_masuk_bulan_ini: number;
  perlu_disposisi: number;
  total_surat_keluar: number;
  surat_keluar_hari_ini: number;
  sk_aktif: number;
  total_pegawai: number;
  pegawai_pns: number;
  pegawai_pppk: number;
  pegawai_honorer: number;
}

export interface AktivitasTerbaru {
  jenis: "masuk" | "keluar";
  id: string;
  kode: string | null;
  nomor: string;
  perihal: string;
  pihak: string;
  tanggal: string;
  status: string;
  created_at: string;
}

export interface KlasifikasiItem {
  jenis: "Masuk" | "Keluar";
  id: string;
  kode_agenda: string | null;
  nomor: string;
  perihal: string;
  tanggal: string;
  kode_klasifikasi: string;
  file_type: string | null;
  status: string;
  file_size_kb: number | null;
}

// ─── DATABASE TYPE (untuk Supabase Client generics) ───────────────────────────

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Omit<Profile, "created_at" | "updated_at">; Update: Partial<Profile> };
      sekolah_info: { Row: SekolahInfo; Insert: Partial<SekolahInfo>; Update: Partial<SekolahInfo> };
      pegawai: { Row: Pegawai; Insert: Omit<Pegawai, "id" | "created_at" | "updated_at">; Update: Partial<Pegawai> };
      surat_masuk: { Row: SuratMasuk; Insert: Omit<SuratMasuk, "id" | "kode_agenda" | "created_at" | "updated_at">; Update: Partial<SuratMasuk> };
      surat_keluar: { Row: SuratKeluar; Insert: Omit<SuratKeluar, "id" | "kode_agenda" | "created_at" | "updated_at">; Update: Partial<SuratKeluar> };
      arsip_sk: { Row: ArsipSK; Insert: Omit<ArsipSK, "id" | "created_at" | "updated_at">; Update: Partial<ArsipSK> };
      arsip_vital: { Row: ArsipVital; Insert: Omit<ArsipVital, "id" | "created_at" | "updated_at">; Update: Partial<ArsipVital> };
      sppd: { Row: SPPD; Insert: Omit<SPPD, "id" | "kode_sppd" | "nominal_total" | "created_at" | "updated_at">; Update: Partial<SPPD> };
      dokumentasi_kegiatan: { Row: DokumentasiKegiatan; Insert: Omit<DokumentasiKegiatan, "id" | "created_at" | "updated_at">; Update: Partial<DokumentasiKegiatan> };
      tunjuk_silang: { Row: TunjukSilang; Insert: Omit<TunjukSilang, "id" | "created_at">; Update: Partial<TunjukSilang> };
      generator_log: { Row: GeneratorLog; Insert: Omit<GeneratorLog, "id" | "created_at">; Update: never };
    };
    Views: {
      vw_dashboard_stats: { Row: DashboardStats };
      vw_aktivitas_terbaru: { Row: AktivitasTerbaru };
      vw_klasifikasi: { Row: KlasifikasiItem };
    };
    Functions: {
      fn_cek_duplikat_surat_masuk: { Args: { p_nomor: string }; Returns: boolean };
      fn_suggest_kode_klasifikasi: { Args: { p_perihal: string }; Returns: { kode: string; label: string; confidence: number }[] };
      fn_get_tunjuk_silang: { Args: { p_doc_id: string; p_doc_type: string }; Returns: { ts_id: string; arah: string; nomor: string; perihal: string; tipe: string; hubungan: string; tanggal: string }[] };
    };
    Enums: {
      user_role: UserRole;
      status_pegawai: StatusPegawai;
      kondisi_dokumen: KondisiDokumen;
      level_vital: LevelVital;
      prioritas_surat: PrioritasSurat;
      status_sm: StatusSuratMasuk;
      status_sk_keluar: StatusSuratKeluar;
      status_arsip_sk: StatusArsipSK;
      status_sppd: StatusSPPD;
      jenis_hub_silang: JenisHubunganSilang;
    };
  };
};

// ─── FORM TYPES (untuk Generator Surat templates) ─────────────────────────────

export interface FormDataTppk {
  nomor: string;
  tahunAjaran: string;
  tanggalDitetapkan: string;
  ketuaTppk: string;
  anggota1: string;
  anggota2: string;
  ttdNama: string;
  ttdJabatan: string;
  ttdNip: string;
}

export interface FormDataPanggilan {
  nomor: string;
  namaOrtu: string;
  namaSiswa: string;
  kelas: string;
  hariTanggal: string;
  waktu: string;
  bertemu: string;
  alasan: string;
}

export interface FormDataAktif {
  nomor: string;
  namaSiswa: string;
  ttl: string;
  nisn: string;
  kelas: string;
  namaOrtu: string;
  pekerjaan: string;
  alamat: string;
  keperluan: string;
  tanggalSurat: string;
}

export interface FormDataMutasi {
  nomor: string;
  namaSiswa: string;
  ttl: string;
  nisn: string;
  kelas: string;
  namaOrtu: string;
  alasan: string;
  sekolahTujuan: string;
  alamatTujuan: string;
  tanggalSurat: string;
}

// ─── KODE KLASIFIKASI MAP ─────────────────────────────────────────────────────

export const KODE_KLASIFIKASI_MAP: Record<string, { label: string; desc: string }> = {
  "000":   { label: "000 - Umum",                   desc: "Undangan, Edaran Umum, Rapat" },
  "421.2": { label: "421.2 - Pendidikan Dasar",     desc: "Kurikulum, Mutasi Siswa, PPDB" },
  "800":   { label: "800 - Kepegawaian",             desc: "SK, Cuti, Mutasi Guru, NUPTK" },
  "900":   { label: "900 - Keuangan",                desc: "SPJ BOS, Kwitansi, Laporan" },
};

// ─── STATUS COLOR MAP ─────────────────────────────────────────────────────────

export const STATUS_SM_COLOR: Record<StatusSuratMasuk, string> = {
  Baru:     "bg-emerald-500 text-white",
  Diproses: "bg-amber-500/20 text-amber-600",
  Selesai:  "border-slate-200 text-slate-600",
};

export const STATUS_SK_COLOR: Record<StatusSuratKeluar, string> = {
  Terkirim:                       "bg-amber-500 text-white",
  "Menunggu TTD Kepala Sekolah":  "bg-slate-200 text-slate-600",
};

export const STATUS_SPPD_COLOR: Record<StatusSPPD, string> = {
  Cair:     "bg-emerald-500 text-white",
  Menunggu: "bg-amber-500/20 text-amber-600",
  Draf:     "text-slate-500",
};

export const STATUS_PEGAWAI_COLOR: Record<StatusPegawai, string> = {
  PNS:     "bg-blue-100 text-blue-800 border-blue-200",
  PPPK:    "bg-teal-100 text-teal-800 border-teal-200",
  Honorer: "bg-orange-100 text-orange-800 border-orange-200",
};
