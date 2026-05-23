-- ================================================================
-- ARSIP SEKOLAH - Supabase Complete SQL Schema
-- Sistem Manajemen Persuratan & Pengarsipan
-- SD Negeri 02 Cibadak
--
-- Compatible dengan: Supabase (PostgreSQL 15+)
-- Deployment: Jalankan file ini di Supabase SQL Editor
-- ================================================================

-- ================================================================
-- SECTION 0: EXTENSIONS
-- ================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- ================================================================
-- SECTION 0.5: CLEANUP — Safe re-run (idempotent)
-- Drop semua trigger, policy, dan index sebelum recreate.
-- Tabel TIDAK di-drop agar data tidak hilang.
-- ================================================================

-- ── Triggers ──────────────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_profiles_updated_at     ON public.profiles;
DROP TRIGGER IF EXISTS on_auth_user_created         ON auth.users;
DROP TRIGGER IF EXISTS trg_sekolah_info_updated_at  ON public.sekolah_info;
DROP TRIGGER IF EXISTS trg_pegawai_updated_at       ON public.pegawai;
DROP TRIGGER IF EXISTS trg_surat_masuk_kode         ON public.surat_masuk;
DROP TRIGGER IF EXISTS trg_surat_masuk_updated_at   ON public.surat_masuk;
DROP TRIGGER IF EXISTS trg_surat_keluar_kode        ON public.surat_keluar;
DROP TRIGGER IF EXISTS trg_surat_keluar_updated_at  ON public.surat_keluar;
DROP TRIGGER IF EXISTS trg_arsip_sk_updated_at      ON public.arsip_sk;
DROP TRIGGER IF EXISTS trg_arsip_vital_updated_at   ON public.arsip_vital;
DROP TRIGGER IF EXISTS trg_sppd_kode                ON public.sppd;
DROP TRIGGER IF EXISTS trg_sppd_updated_at          ON public.sppd;
DROP TRIGGER IF EXISTS trg_dokumentasi_updated_at   ON public.dokumentasi_kegiatan;
DROP TRIGGER IF EXISTS set_kode_agenda               ON public.surat_masuk;
DROP TRIGGER IF EXISTS set_kode_agenda_keluar        ON public.surat_keluar;
DROP TRIGGER IF EXISTS set_kode_sppd                 ON public.sppd;

-- ── Policies — profiles ───────────────────────────────────────────────────────
DROP POLICY IF EXISTS "profiles_select_own"          ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_admin"        ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own"          ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_admin"        ON public.profiles;

-- ── Policies — sekolah_info ───────────────────────────────────────────────────
DROP POLICY IF EXISTS "sekolah_info_select_all"      ON public.sekolah_info;
DROP POLICY IF EXISTS "sekolah_info_update_admin"    ON public.sekolah_info;

-- ── Policies — pegawai ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "pegawai_select_authenticated" ON public.pegawai;
DROP POLICY IF EXISTS "pegawai_insert_operator"      ON public.pegawai;
DROP POLICY IF EXISTS "pegawai_update_operator"      ON public.pegawai;
DROP POLICY IF EXISTS "pegawai_delete_admin"         ON public.pegawai;

-- ── Policies — surat_masuk ────────────────────────────────────────────────────
DROP POLICY IF EXISTS "surat_masuk_select"           ON public.surat_masuk;
DROP POLICY IF EXISTS "surat_masuk_insert"           ON public.surat_masuk;
DROP POLICY IF EXISTS "surat_masuk_update"           ON public.surat_masuk;
DROP POLICY IF EXISTS "surat_masuk_delete_admin"     ON public.surat_masuk;

-- ── Policies — surat_keluar ───────────────────────────────────────────────────
DROP POLICY IF EXISTS "surat_keluar_select"          ON public.surat_keluar;
DROP POLICY IF EXISTS "surat_keluar_insert"          ON public.surat_keluar;
DROP POLICY IF EXISTS "surat_keluar_update"          ON public.surat_keluar;
DROP POLICY IF EXISTS "surat_keluar_delete_admin"    ON public.surat_keluar;

-- ── Policies — arsip_sk ───────────────────────────────────────────────────────
DROP POLICY IF EXISTS "arsip_sk_select"              ON public.arsip_sk;
DROP POLICY IF EXISTS "arsip_sk_insert"              ON public.arsip_sk;
DROP POLICY IF EXISTS "arsip_sk_update"              ON public.arsip_sk;
DROP POLICY IF EXISTS "arsip_sk_delete_admin"        ON public.arsip_sk;

-- ── Policies — arsip_vital ────────────────────────────────────────────────────
DROP POLICY IF EXISTS "arsip_vital_select_restricted" ON public.arsip_vital;
DROP POLICY IF EXISTS "arsip_vital_insert_admin"     ON public.arsip_vital;
DROP POLICY IF EXISTS "arsip_vital_update_admin"     ON public.arsip_vital;

-- ── Policies — sppd ───────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "sppd_select"                  ON public.sppd;
DROP POLICY IF EXISTS "sppd_insert"                  ON public.sppd;
DROP POLICY IF EXISTS "sppd_update"                  ON public.sppd;
DROP POLICY IF EXISTS "sppd_delete_admin"            ON public.sppd;

-- ── Policies — dokumentasi_kegiatan ──────────────────────────────────────────
DROP POLICY IF EXISTS "dokumentasi_select"           ON public.dokumentasi_kegiatan;
DROP POLICY IF EXISTS "dokumentasi_insert"           ON public.dokumentasi_kegiatan;
DROP POLICY IF EXISTS "dokumentasi_update"           ON public.dokumentasi_kegiatan;
DROP POLICY IF EXISTS "dokumentasi_delete_admin"     ON public.dokumentasi_kegiatan;

-- ── Policies — tunjuk_silang ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "tunjuk_silang_select"         ON public.tunjuk_silang;
DROP POLICY IF EXISTS "tunjuk_silang_insert"         ON public.tunjuk_silang;
DROP POLICY IF EXISTS "tunjuk_silang_delete_admin"   ON public.tunjuk_silang;

-- ── Policies — generator_log ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "genlog_select_own"            ON public.generator_log;
DROP POLICY IF EXISTS "genlog_select_admin"          ON public.generator_log;
DROP POLICY IF EXISTS "genlog_insert"                ON public.generator_log;

-- ── Indexes (recreate if changed) ────────────────────────────────────────────
DROP INDEX IF EXISTS idx_pegawai_nama;
DROP INDEX IF EXISTS idx_pegawai_status;
DROP INDEX IF EXISTS idx_pegawai_is_active;
DROP INDEX IF EXISTS idx_sm_status;
DROP INDEX IF EXISTS idx_sm_tanggal;
DROP INDEX IF EXISTS idx_sm_klasifikasi;
DROP INDEX IF EXISTS idx_sm_prioritas;
DROP INDEX IF EXISTS idx_sm_search;
DROP INDEX IF EXISTS idx_sk_status;
DROP INDEX IF EXISTS idx_sk_tanggal;
DROP INDEX IF EXISTS idx_sk_klasifikasi;
DROP INDEX IF EXISTS idx_sk_search;
DROP INDEX IF EXISTS idx_arsip_sk_status;
DROP INDEX IF EXISTS idx_arsip_sk_tahun;
DROP INDEX IF EXISTS idx_arsip_sk_tanggal;
DROP INDEX IF EXISTS idx_arsip_sk_search;
DROP INDEX IF EXISTS idx_sppd_pegawai;
DROP INDEX IF EXISTS idx_sppd_tanggal;
DROP INDEX IF EXISTS idx_sppd_status;
DROP INDEX IF EXISTS idx_dokumentasi_tanggal;
DROP INDEX IF EXISTS idx_dokumentasi_tags;
DROP INDEX IF EXISTS idx_dokumentasi_search;
DROP INDEX IF EXISTS idx_ts_source;
DROP INDEX IF EXISTS idx_ts_target;
DROP INDEX IF EXISTS idx_genlog_jenis;
DROP INDEX IF EXISTS idx_genlog_creator;
DROP INDEX IF EXISTS idx_genlog_tanggal;
DROP INDEX IF EXISTS idx_sekolah_info_singleton;

-- ================================================================
-- SECTION 1: ENUM TYPES
-- Dibungkus DO block agar aman dijalankan ulang (idempotent).
-- ================================================================

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'kepala_sekolah', 'operator', 'viewer');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type user_role already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE status_pegawai AS ENUM ('PNS', 'PPPK', 'Honorer');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type status_pegawai already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE kondisi_dokumen AS ENUM ('Sangat Baik', 'Baik', 'Kusam', 'Rusak');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type kondisi_dokumen already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE level_vital AS ENUM ('Top Secret', 'Confidential', 'Restricted', 'Internal');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type level_vital already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE prioritas_surat AS ENUM ('Tinggi', 'Normal');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type prioritas_surat already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE status_sm AS ENUM ('Baru', 'Diproses', 'Selesai');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type status_sm already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE status_sk_keluar AS ENUM ('Terkirim', 'Menunggu TTD Kepala Sekolah');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type status_sk_keluar already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE status_arsip_sk AS ENUM ('Aktif', 'Arsip Terpusat', 'Tidak Aktif');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type status_arsip_sk already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE status_sppd AS ENUM ('Draf', 'Menunggu', 'Cair');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type status_sppd already exists, skipping.';
END $$;

DO $$ BEGIN
  CREATE TYPE jenis_hub_silang AS ENUM ('Tindak Lanjut', 'Balasan', 'Lampiran', 'Referensi');
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'Type jenis_hub_silang already exists, skipping.';
END $$;

-- ================================================================
-- SECTION 2: HELPER FUNCTION — auto update `updated_at`
-- ================================================================

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- ================================================================
-- SECTION 3: PROFILES
-- Extends Supabase auth.users. Auto-created on signup via trigger.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  nip         TEXT,
  role        user_role NOT NULL DEFAULT 'operator',
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- Auto-create profile when user registers
CREATE OR REPLACE FUNCTION public.fn_handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'operator'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.fn_handle_new_user();

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "profiles_update_admin"
  ON public.profiles FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ================================================================
-- SECTION 4: SEKOLAH_INFO
-- Konfigurasi tunggal data sekolah. Hanya 1 baris (singleton).
-- ================================================================

CREATE TABLE IF NOT EXISTS public.sekolah_info (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama            TEXT NOT NULL DEFAULT 'SD Negeri 02 Cibadak',
  npsn            TEXT DEFAULT '20000001',
  nss             TEXT DEFAULT '101000000001',
  alamat          TEXT DEFAULT 'Jl. Raya Cibadak No. 02, Kab. Sukabumi',
  kota            TEXT DEFAULT 'Kab. Sukabumi',
  kode_pos        TEXT DEFAULT '43351',
  telepon         TEXT DEFAULT '(0266) 531-XXX',
  email           TEXT DEFAULT 'sdn02cibadak@gmail.com',
  website         TEXT,
  nama_kepsek     TEXT DEFAULT 'Drs. Budi Santoso, M.Pd',
  nip_kepsek      TEXT DEFAULT '19700101 199512 1 001',
  jabatan_kepsek  TEXT DEFAULT 'Kepala Sekolah',
  kode_surat      TEXT DEFAULT 'SD.02',     -- digunakan di penomoran surat: xxx/NNN/SD.02/YYYY
  logo_url        TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pastikan hanya 1 baris
CREATE UNIQUE INDEX idx_sekolah_info_singleton ON public.sekolah_info ((TRUE));

CREATE TRIGGER trg_sekolah_info_updated_at
  BEFORE UPDATE ON public.sekolah_info
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

ALTER TABLE public.sekolah_info ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sekolah_info_select_all"
  ON public.sekolah_info FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "sekolah_info_update_admin"
  ON public.sekolah_info FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'kepala_sekolah')
  ));

-- ================================================================
-- SECTION 5: PEGAWAI
-- Master data guru dan tenaga kependidikan. Sumber tunggal untuk
-- SPPD, Generator Surat (TTD), dan Dashboard Stats.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.pegawai (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama                 TEXT NOT NULL,
  nip                  TEXT,
  nuptk                TEXT,
  golongan             TEXT,
  tmt_golongan         DATE,
  jabatan              TEXT NOT NULL,
  status_kepegawaian   status_pegawai NOT NULL DEFAULT 'Honorer',
  mata_pelajaran       TEXT DEFAULT '-',
  kelengkapan_berkas   SMALLINT NOT NULL DEFAULT 0 CHECK (kelengkapan_berkas BETWEEN 0 AND 100),
  foto_initials        TEXT,                        -- 2-char avatar, e.g. "BS"
  foto_url             TEXT,
  tempat_lahir         TEXT,
  tanggal_lahir        DATE,
  jenis_kelamin        CHAR(1) CHECK (jenis_kelamin IN ('L', 'P')),
  pendidikan_terakhir  TEXT,
  is_active            BOOLEAN NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_pegawai_updated_at
  BEFORE UPDATE ON public.pegawai
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_pegawai_nama       ON public.pegawai USING GIN (to_tsvector('indonesian', nama));
CREATE INDEX idx_pegawai_status     ON public.pegawai (status_kepegawaian);
CREATE INDEX idx_pegawai_is_active  ON public.pegawai (is_active);

ALTER TABLE public.pegawai ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pegawai_select_authenticated"
  ON public.pegawai FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "pegawai_insert_operator"
  ON public.pegawai FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'operator')
  ));

CREATE POLICY "pegawai_update_operator"
  ON public.pegawai FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'operator')
  ));

CREATE POLICY "pegawai_delete_admin"
  ON public.pegawai FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ================================================================
-- SECTION 6: SURAT_MASUK
-- Buku agenda surat masuk. Kode agenda auto-generate via sequence.
-- ================================================================

CREATE SEQUENCE IF NOT EXISTS seq_surat_masuk START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.surat_masuk (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_agenda      TEXT UNIQUE,                    -- e.g. "SM-2026-001" (auto)
  nomor_surat      TEXT NOT NULL,                  -- nomor dari pengirim
  perihal          TEXT NOT NULL,
  asal_surat       TEXT NOT NULL,
  tanggal_surat    DATE,                           -- tanggal di surat
  tanggal_terima   DATE NOT NULL DEFAULT CURRENT_DATE,
  status           status_sm NOT NULL DEFAULT 'Baru',
  prioritas        prioritas_surat NOT NULL DEFAULT 'Normal',
  kode_klasifikasi TEXT NOT NULL DEFAULT '000',    -- '000','421.2','800','900', dll
  file_url         TEXT,
  file_type        TEXT,                           -- 'pdf' | 'image'
  catatan          TEXT,
  disposisi_kepada TEXT,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-generate kode_agenda setiap INSERT
CREATE OR REPLACE FUNCTION fn_gen_kode_surat_masuk()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.kode_agenda IS NULL THEN
    NEW.kode_agenda := 'SM-' || EXTRACT(YEAR FROM NOW())::TEXT
                    || '-' || LPAD(NEXTVAL('seq_surat_masuk')::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_surat_masuk_kode
  BEFORE INSERT ON public.surat_masuk
  FOR EACH ROW EXECUTE FUNCTION fn_gen_kode_surat_masuk();

CREATE TRIGGER trg_surat_masuk_updated_at
  BEFORE UPDATE ON public.surat_masuk
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_sm_status        ON public.surat_masuk (status);
CREATE INDEX idx_sm_tanggal       ON public.surat_masuk (tanggal_terima DESC);
CREATE INDEX idx_sm_klasifikasi   ON public.surat_masuk (kode_klasifikasi);
CREATE INDEX idx_sm_prioritas     ON public.surat_masuk (prioritas) WHERE prioritas = 'Tinggi';
CREATE INDEX idx_sm_search        ON public.surat_masuk
  USING GIN (to_tsvector('indonesian', perihal || ' ' || asal_surat || ' ' || nomor_surat));

ALTER TABLE public.surat_masuk ENABLE ROW LEVEL SECURITY;

CREATE POLICY "surat_masuk_select" ON public.surat_masuk FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "surat_masuk_insert" ON public.surat_masuk FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "surat_masuk_update" ON public.surat_masuk FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "surat_masuk_delete_admin" ON public.surat_masuk FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 7: SURAT_KELUAR
-- Buku agenda surat keluar. Kode agenda & nomor surat auto-suggest.
-- ================================================================

CREATE SEQUENCE IF NOT EXISTS seq_surat_keluar START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.surat_keluar (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_agenda      TEXT UNIQUE,                    -- e.g. "SK-2026-001" (auto)
  nomor_surat      TEXT NOT NULL,                  -- e.g. "421.2/100/SD.02/2026"
  perihal          TEXT NOT NULL,
  tujuan           TEXT NOT NULL,
  tanggal_surat    DATE NOT NULL DEFAULT CURRENT_DATE,
  status           status_sk_keluar NOT NULL DEFAULT 'Menunggu TTD Kepala Sekolah',
  kode_klasifikasi TEXT NOT NULL DEFAULT '000',
  file_url         TEXT,
  catatan          TEXT,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION fn_gen_kode_surat_keluar()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.kode_agenda IS NULL THEN
    NEW.kode_agenda := 'SK-' || EXTRACT(YEAR FROM NOW())::TEXT
                    || '-' || LPAD(NEXTVAL('seq_surat_keluar')::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_surat_keluar_kode
  BEFORE INSERT ON public.surat_keluar
  FOR EACH ROW EXECUTE FUNCTION fn_gen_kode_surat_keluar();

CREATE TRIGGER trg_surat_keluar_updated_at
  BEFORE UPDATE ON public.surat_keluar
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_sk_status      ON public.surat_keluar (status);
CREATE INDEX idx_sk_tanggal     ON public.surat_keluar (tanggal_surat DESC);
CREATE INDEX idx_sk_klasifikasi ON public.surat_keluar (kode_klasifikasi);
CREATE INDEX idx_sk_search      ON public.surat_keluar
  USING GIN (to_tsvector('indonesian', perihal || ' ' || tujuan || ' ' || nomor_surat));

ALTER TABLE public.surat_keluar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "surat_keluar_select" ON public.surat_keluar FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "surat_keluar_insert" ON public.surat_keluar FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "surat_keluar_update" ON public.surat_keluar FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "surat_keluar_delete_admin" ON public.surat_keluar FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 8: ARSIP_SK
-- Surat Keputusan (SK) resmi sekolah. Mendukung QR/TTE validation.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.arsip_sk (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_sk             TEXT UNIQUE,                -- e.g. "SK-TGS-001"
  nomor_sk            TEXT NOT NULL,
  tentang             TEXT NOT NULL,
  tanggal_ditetapkan  DATE NOT NULL,
  status              status_arsip_sk NOT NULL DEFAULT 'Aktif',
  tahun_ajaran        TEXT,
  penandatangan_nama  TEXT,
  penandatangan_nip   TEXT,
  penandatangan_jabatan TEXT DEFAULT 'Kepala Sekolah',
  file_url            TEXT,
  qr_code_url         TEXT,
  tte_hash            TEXT,                       -- hash TTE dari BSSN
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_arsip_sk_updated_at
  BEFORE UPDATE ON public.arsip_sk
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_arsip_sk_status  ON public.arsip_sk (status);
CREATE INDEX idx_arsip_sk_tahun   ON public.arsip_sk (tahun_ajaran);
CREATE INDEX idx_arsip_sk_tanggal ON public.arsip_sk (tanggal_ditetapkan DESC);
CREATE INDEX idx_arsip_sk_search  ON public.arsip_sk
  USING GIN (to_tsvector('indonesian', tentang || ' ' || nomor_sk));

ALTER TABLE public.arsip_sk ENABLE ROW LEVEL SECURITY;

CREATE POLICY "arsip_sk_select"  ON public.arsip_sk FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "arsip_sk_insert"  ON public.arsip_sk FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'operator', 'kepala_sekolah')));
CREATE POLICY "arsip_sk_update"  ON public.arsip_sk FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'operator', 'kepala_sekolah')));
CREATE POLICY "arsip_sk_delete_admin" ON public.arsip_sk FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 9: ARSIP_VITAL
-- Dokumen vital / tak tergantikan. Akses terbatas (RLS ketat).
-- Frontend menggunakan PIN lokal untuk UX, bukan autentikasi nyata.
-- Akses di DB level dikontrol oleh role.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.arsip_vital (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_vital       TEXT UNIQUE,                   -- e.g. "VTL-001"
  nama_dokumen     TEXT NOT NULL,
  tahun_terbit     TEXT,
  lokasi_fisik     TEXT NOT NULL,
  kondisi          kondisi_dokumen NOT NULL DEFAULT 'Baik',
  level_keamanan   level_vital NOT NULL DEFAULT 'Restricted',
  file_url         TEXT,                          -- scan/foto salinan
  catatan          TEXT,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_arsip_vital_updated_at
  BEFORE UPDATE ON public.arsip_vital
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

ALTER TABLE public.arsip_vital ENABLE ROW LEVEL SECURITY;

-- Hanya admin & kepala_sekolah yang bisa melihat arsip vital
CREATE POLICY "arsip_vital_select_restricted"
  ON public.arsip_vital FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'kepala_sekolah')
  ));

CREATE POLICY "arsip_vital_insert_admin"
  ON public.arsip_vital FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

CREATE POLICY "arsip_vital_update_admin"
  ON public.arsip_vital FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ================================================================
-- SECTION 10: SPPD (Surat Perintah Perjalanan Dinas)
-- Referensi ke tabel pegawai untuk nama & jabatan.
-- nominal disimpan dalam satuan rupiah (BIGINT).
-- ================================================================

CREATE SEQUENCE IF NOT EXISTS seq_sppd START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.sppd (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_sppd           TEXT UNIQUE,                -- e.g. "SPD-001" (auto)
  pegawai_id          UUID REFERENCES public.pegawai(id) ON DELETE SET NULL,
  pegawai_nama        TEXT NOT NULL,              -- denormalized untuk historical record
  pegawai_jabatan     TEXT,
  pegawai_nip         TEXT,
  tujuan              TEXT NOT NULL,
  keperluan           TEXT,
  tanggal_berangkat   DATE NOT NULL,
  tanggal_kembali     DATE,
  nominal_uang_harian BIGINT NOT NULL DEFAULT 0,  -- dalam rupiah
  nominal_transport   BIGINT NOT NULL DEFAULT 0,
  beban_anggaran      TEXT DEFAULT 'Dana BOS Reguler Tahap I',
  nomor_surat_tugas   TEXT,
  status              status_sppd NOT NULL DEFAULT 'Draf',
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_sppd_nominal_positive CHECK (nominal_uang_harian >= 0 AND nominal_transport >= 0)
);

-- Computed: total nominal
ALTER TABLE public.sppd ADD COLUMN IF NOT EXISTS
  nominal_total BIGINT GENERATED ALWAYS AS (nominal_uang_harian + nominal_transport) STORED;

CREATE OR REPLACE FUNCTION fn_gen_kode_sppd()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.kode_sppd IS NULL THEN
    NEW.kode_sppd := 'SPD-' || LPAD(NEXTVAL('seq_sppd')::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sppd_kode
  BEFORE INSERT ON public.sppd
  FOR EACH ROW EXECUTE FUNCTION fn_gen_kode_sppd();

CREATE TRIGGER trg_sppd_updated_at
  BEFORE UPDATE ON public.sppd
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_sppd_pegawai  ON public.sppd (pegawai_id);
CREATE INDEX idx_sppd_tanggal  ON public.sppd (tanggal_berangkat DESC);
CREATE INDEX idx_sppd_status   ON public.sppd (status);

ALTER TABLE public.sppd ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sppd_select"  ON public.sppd FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "sppd_insert"  ON public.sppd FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "sppd_update"  ON public.sppd FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "sppd_delete_admin" ON public.sppd FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 11: DOKUMENTASI_KEGIATAN
-- Galeri foto kegiatan sekolah. Bisa menyimpan banyak foto per event.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.dokumentasi_kegiatan (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  judul            TEXT NOT NULL,
  tanggal_kegiatan DATE NOT NULL,
  tags             TEXT[] DEFAULT '{}',           -- e.g. {"#Upacara", "#Nasional"}
  foto_urls        TEXT[] DEFAULT '{}',           -- array URL foto (Supabase Storage)
  thumbnail_url    TEXT,
  color_gradient   TEXT DEFAULT 'from-blue-500 to-cyan-500',  -- untuk UI card mockup
  catatan          TEXT,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_dokumentasi_updated_at
  BEFORE UPDATE ON public.dokumentasi_kegiatan
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE INDEX idx_dokumentasi_tanggal ON public.dokumentasi_kegiatan (tanggal_kegiatan DESC);
CREATE INDEX idx_dokumentasi_tags    ON public.dokumentasi_kegiatan USING GIN (tags);
CREATE INDEX idx_dokumentasi_search  ON public.dokumentasi_kegiatan
  USING GIN (to_tsvector('indonesian', judul));

ALTER TABLE public.dokumentasi_kegiatan ENABLE ROW LEVEL SECURITY;

CREATE POLICY "dokumentasi_select"  ON public.dokumentasi_kegiatan FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "dokumentasi_insert"  ON public.dokumentasi_kegiatan FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "dokumentasi_update"  ON public.dokumentasi_kegiatan FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "dokumentasi_delete_admin" ON public.dokumentasi_kegiatan FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 12: TUNJUK_SILANG
-- Cross-reference antar dokumen (graph edge table).
-- Source -> Target dengan tipe hubungan.
-- Mendukung: surat_masuk, surat_keluar, arsip_sk, sppd
-- ================================================================

CREATE TABLE IF NOT EXISTS public.tunjuk_silang (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Dokumen akar/sumber
  source_type     TEXT NOT NULL CHECK (source_type IN ('surat_masuk','surat_keluar','arsip_sk','sppd')),
  source_id       UUID NOT NULL,
  source_nomor    TEXT,                           -- cache untuk display cepat
  source_perihal  TEXT,

  -- Dokumen tindak lanjut/target
  target_type     TEXT NOT NULL CHECK (target_type IN ('surat_masuk','surat_keluar','arsip_sk','sppd')),
  target_id       UUID NOT NULL,
  target_nomor    TEXT,
  target_perihal  TEXT,

  -- Relasi
  tipe_hubungan   jenis_hub_silang NOT NULL DEFAULT 'Tindak Lanjut',
  keterangan      TEXT,

  created_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Tidak boleh duplikat pasangan
  UNIQUE (source_id, target_id)
);

CREATE INDEX idx_ts_source ON public.tunjuk_silang (source_id, source_type);
CREATE INDEX idx_ts_target ON public.tunjuk_silang (target_id, target_type);

ALTER TABLE public.tunjuk_silang ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tunjuk_silang_select"  ON public.tunjuk_silang FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "tunjuk_silang_insert"  ON public.tunjuk_silang FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "tunjuk_silang_delete_admin" ON public.tunjuk_silang FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- ================================================================
-- SECTION 13: GENERATOR_LOG
-- Log setiap surat yang digenerate dari Generator Surat.
-- form_data disimpan sebagai JSONB untuk fleksibilitas.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.generator_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jenis_surat  TEXT NOT NULL,                    -- 'tppk' | 'panggilan' | 'aktif' | 'mutasi'
  form_data    JSONB NOT NULL DEFAULT '{}',       -- snapshot lengkap form saat generate
  nomor_surat  TEXT,
  file_url     TEXT,
  created_by   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_genlog_jenis    ON public.generator_log (jenis_surat);
CREATE INDEX idx_genlog_creator  ON public.generator_log (created_by);
CREATE INDEX idx_genlog_tanggal  ON public.generator_log (created_at DESC);

ALTER TABLE public.generator_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "genlog_select_own"  ON public.generator_log FOR SELECT TO authenticated
  USING (created_by = auth.uid());
CREATE POLICY "genlog_select_admin" ON public.generator_log FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "genlog_insert"      ON public.generator_log FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- ================================================================
-- SECTION 14: VIEWS
-- ================================================================

-- 14.1 Dashboard Stats — satu query untuk semua angka di homepage
CREATE OR REPLACE VIEW public.vw_dashboard_stats AS
SELECT
  (SELECT COUNT(*)              FROM public.surat_masuk)                                                        AS total_surat_masuk,
  (SELECT COUNT(*)              FROM public.surat_masuk WHERE tanggal_terima >= DATE_TRUNC('month', NOW()))     AS surat_masuk_bulan_ini,
  (SELECT COUNT(*)              FROM public.surat_masuk WHERE status = 'Baru')                                  AS perlu_disposisi,
  (SELECT COUNT(*)              FROM public.surat_keluar)                                                       AS total_surat_keluar,
  (SELECT COUNT(*)              FROM public.surat_keluar WHERE tanggal_surat >= CURRENT_DATE)                   AS surat_keluar_hari_ini,
  (SELECT COUNT(*)              FROM public.arsip_sk WHERE status = 'Aktif')                                    AS sk_aktif,
  (SELECT COUNT(*)              FROM public.pegawai WHERE is_active = TRUE)                                     AS total_pegawai,
  (SELECT COUNT(*)              FROM public.pegawai WHERE is_active = TRUE AND status_kepegawaian = 'PNS')      AS pegawai_pns,
  (SELECT COUNT(*)              FROM public.pegawai WHERE is_active = TRUE AND status_kepegawaian = 'PPPK')     AS pegawai_pppk,
  (SELECT COUNT(*)              FROM public.pegawai WHERE is_active = TRUE AND status_kepegawaian = 'Honorer')  AS pegawai_honorer;

-- 14.2 Aktivitas Terbaru — gabungan surat masuk & keluar, diurutkan terbaru
CREATE OR REPLACE VIEW public.vw_aktivitas_terbaru AS
  SELECT
    'masuk'          AS jenis,
    id,
    kode_agenda      AS kode,
    nomor_surat      AS nomor,
    perihal,
    asal_surat       AS pihak,
    tanggal_terima   AS tanggal,
    status::TEXT     AS status,
    created_at
  FROM public.surat_masuk
  UNION ALL
  SELECT
    'keluar'         AS jenis,
    id,
    kode_agenda      AS kode,
    nomor_surat      AS nomor,
    perihal,
    tujuan           AS pihak,
    tanggal_surat    AS tanggal,
    status::TEXT     AS status,
    created_at
  FROM public.surat_keluar
  ORDER BY created_at DESC;

-- 14.3 Klasifikasi View — unified view untuk halaman Digital Filing Plan
CREATE OR REPLACE VIEW public.vw_klasifikasi AS
  SELECT
    'Masuk'          AS jenis,
    id,
    kode_agenda,
    nomor_surat      AS nomor,
    perihal,
    tanggal_terima   AS tanggal,   -- kolom ke-6
    kode_klasifikasi,
    file_type,
    status::TEXT     AS status,
    NULL::BIGINT     AS file_size_kb
  FROM public.surat_masuk
  UNION ALL
  SELECT
    'Keluar'         AS jenis,
    id,
    kode_agenda,
    nomor_surat      AS nomor,
    perihal,
    tanggal_surat    AS tanggal,   -- kolom ke-6
    kode_klasifikasi,
    NULL             AS file_type,
    status::TEXT     AS status,
    NULL::BIGINT     AS file_size_kb
  FROM public.surat_keluar
  ORDER BY 6 DESC;                 -- gunakan posisi (6) agar aman di semua versi PostgreSQL

-- 14.4 Tunjuk Silang View — untuk rendering Cross-Reference Graph
CREATE OR REPLACE VIEW public.vw_tunjuk_silang AS
SELECT
  ts.id,
  ts.source_type,
  ts.source_id,
  ts.source_nomor,
  ts.source_perihal,
  ts.target_type,
  ts.target_id,
  ts.target_nomor,
  ts.target_perihal,
  ts.tipe_hubungan,
  ts.keterangan,
  ts.created_at,
  p.full_name AS created_by_name
FROM public.tunjuk_silang ts
LEFT JOIN public.profiles p ON p.id = ts.created_by;

-- ================================================================
-- SECTION 15: HELPER RPC FUNCTIONS (callable from frontend via supabase.rpc)
-- ================================================================

-- RPC: Cek duplikat nomor surat masuk
CREATE OR REPLACE FUNCTION public.fn_cek_duplikat_surat_masuk(p_nomor TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.surat_masuk
    WHERE LOWER(TRIM(nomor_surat)) = LOWER(TRIM(p_nomor))
  );
$$;

-- RPC: Suggest kode klasifikasi berdasarkan perihal (Simple keyword matching)
CREATE OR REPLACE FUNCTION public.fn_suggest_kode_klasifikasi(p_perihal TEXT)
RETURNS TABLE(kode TEXT, label TEXT, confidence SMALLINT) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
  v_lower TEXT := LOWER(unaccent(p_perihal));
BEGIN
  IF v_lower ~ '(undangan|rapat|edaran|pengumuman)' THEN
    RETURN QUERY SELECT '000', 'Umum - Persuratan Umum', 90::SMALLINT;
  ELSIF v_lower ~ '(siswa|ppdb|mutasi pindah|aktif belajar|kenaikan kelas|ujian|anbk|kurikulum)' THEN
    RETURN QUERY SELECT '421.2', 'Pendidikan Dasar (SD/MI)', 90::SMALLINT;
  ELSIF v_lower ~ '(guru|pegawai|pns|pppk|nuptk|cuti|mutasi guru|sk tugas|kenaikan pangkat|bkd)' THEN
    RETURN QUERY SELECT '800', 'Kepegawaian', 90::SMALLINT;
  ELSIF v_lower ~ '(bos|dana|spj|kwitansi|anggaran|laporan keuangan|pencairan)' THEN
    RETURN QUERY SELECT '900', 'Keuangan', 90::SMALLINT;
  ELSE
    RETURN QUERY SELECT '000', 'Umum (tidak terdeteksi otomatis)', 40::SMALLINT;
  END IF;
END;
$$;

-- RPC: Get dokumen terkait (untuk Tunjuk Silang detail view)
CREATE OR REPLACE FUNCTION public.fn_get_tunjuk_silang(p_doc_id UUID, p_doc_type TEXT)
RETURNS TABLE(
  ts_id    UUID,
  arah     TEXT,
  nomor    TEXT,
  perihal  TEXT,
  tipe     TEXT,
  hubungan TEXT,
  tanggal  TIMESTAMPTZ
) LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT
    id               AS ts_id,
    'keluar'         AS arah,
    target_nomor     AS nomor,
    target_perihal   AS perihal,
    target_type      AS tipe,
    tipe_hubungan::TEXT AS hubungan,
    created_at       AS tanggal          -- alias wajib agar ORDER BY tanggal bekerja
  FROM public.tunjuk_silang
  WHERE source_id = p_doc_id AND source_type = p_doc_type
  UNION ALL
  SELECT
    id               AS ts_id,
    'masuk'          AS arah,
    source_nomor     AS nomor,
    source_perihal   AS perihal,
    source_type      AS tipe,
    tipe_hubungan::TEXT AS hubungan,
    created_at       AS tanggal
  FROM public.tunjuk_silang
  WHERE target_id = p_doc_id AND target_type = p_doc_type
  ORDER BY tanggal DESC;
$$;

-- ================================================================
-- SECTION 16: STORAGE BUCKET SETUP
-- Jalankan ini via Supabase Dashboard > Storage, atau uncomment di bawah
-- ================================================================

-- Bucket untuk file surat masuk/keluar (private)
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('surat-files', 'surat-files', FALSE, 52428800, ARRAY['application/pdf','image/jpeg','image/png','image/webp']);

-- Bucket untuk file SK (private)
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('sk-files', 'sk-files', FALSE, 52428800, ARRAY['application/pdf']);

-- Bucket untuk arsip vital (private, restricted)
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('vital-files', 'vital-files', FALSE, 104857600, ARRAY['application/pdf','image/jpeg','image/png','image/tiff']);

-- Bucket untuk galeri dokumentasi (public)
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('dokumentasi', 'dokumentasi', TRUE, 20971520, ARRAY['image/jpeg','image/png','image/webp']);

-- Bucket untuk avatar profil (public)
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/jpeg','image/png','image/webp']);

-- ================================================================
-- SECTION 17: SEED DATA
-- Data awal yang sama persis dengan dummy data di frontend.
-- ================================================================

-- 17.1 Sekolah Info
INSERT INTO public.sekolah_info (nama, npsn, nss, alamat, kota, kode_pos, telepon, email, nama_kepsek, nip_kepsek, kode_surat)
VALUES (
  'SD Negeri 02 Cibadak',
  '20000001',
  '101000000001',
  'Jl. Raya Cibadak No. 02, Kab. Sukabumi',
  'Kab. Sukabumi',
  '43351',
  '(0266) 531-XXX',
  'sdn02cibadak@gmail.com',
  'Drs. Budi Santoso, M.Pd',
  '19700101 199512 1 001',
  'SD.02'
) ON CONFLICT DO NOTHING;

-- 17.2 Pegawai (6 data sesuai dummy) — hanya insert jika tabel kosong
INSERT INTO public.pegawai (nama, nip, golongan, tmt_golongan, jabatan, status_kepegawaian, mata_pelajaran, kelengkapan_berkas, foto_initials)
SELECT nama, nip, golongan, tmt_golongan, jabatan, status_kepegawaian, mata_pelajaran, kelengkapan_berkas, foto_initials
FROM (VALUES
  ('Drs. Budi Santoso, M.Pd',   '19700101 199512 1 001',  'IV/b',  '2015-04-01'::DATE, 'Kepala Sekolah',       'PNS'::status_pegawai,     '-',          100::SMALLINT, 'BS'),
  ('Ahmad Riyadi, S.Pd',        '19850315 201001 1 004',  'III/c', '2018-04-01'::DATE, 'Guru Kelas V',         'PNS'::status_pegawai,     'Tematik',     80::SMALLINT, 'AR'),
  ('Siti Nurhaliza, S.Pd',      '19901122 201504 2 002',  'IX',    '2021-01-01'::DATE, 'Guru Kelas I',         'PPPK'::status_pegawai,    'Tematik',    100::SMALLINT, 'SN'),
  ('Ujang Koswara, S.Pd.I',     NULL,                     NULL,    '2019-07-15'::DATE, 'Guru Mapel',           'Honorer'::status_pegawai, 'PAI',         60::SMALLINT, 'UK'),
  ('Herman Mulyadi',            NULL,                     NULL,    '2010-01-01'::DATE, 'Tenaga Administrasi',  'Honorer'::status_pegawai, 'Tata Usaha', 100::SMALLINT, 'HM'),
  ('Dian Sastrowardoyo, S.Pd',  '19920514 201903 2 011',  'IX',    '2023-01-01'::DATE, 'Guru Kelas III',       'PPPK'::status_pegawai,    'Tematik',     40::SMALLINT, 'DS')
) AS v(nama, nip, golongan, tmt_golongan, jabatan, status_kepegawaian, mata_pelajaran, kelengkapan_berkas, foto_initials)
WHERE NOT EXISTS (SELECT 1 FROM public.pegawai LIMIT 1);

-- 17.3 Surat Masuk (5 data sesuai dummy)
INSERT INTO public.surat_masuk (kode_agenda, nomor_surat, perihal, asal_surat, tanggal_surat, tanggal_terima, status, prioritas, kode_klasifikasi, file_type) VALUES
  ('SM-2026-001', '421.2/045/SD.02/2026',  'Undangan Rapat Koordinasi BOS',            'Dinas Pendidikan Kota',    '2026-05-15', '2026-05-15', 'Baru',     'Tinggi', '421.2', 'pdf'),
  ('SM-2026-002', '005/KKG/2026',           'Pemanggilan Peserta KKG Gugus',            'Ketua KKG Gugus I',        '2026-05-14', '2026-05-14', 'Diproses', 'Normal', '000',   'pdf'),
  ('SM-2026-003', '112/PRAMUKA/V/2026',     'Permohonan Peminjaman Lapangan',           'Kwarcab Gerakan Pramuka',  '2026-05-12', '2026-05-12', 'Selesai',  'Normal', '000',   'image'),
  ('SM-2026-004', '800/123/BKD/2026',       'Edaran Pemutakhiran Data ASN',             'Badan Kepegawaian Daerah', '2026-05-10', '2026-05-10', 'Baru',     'Tinggi', '800',   'pdf'),
  ('SM-2026-005', 'B-456/KEMENAG/2026',     'Undangan Sosialisasi Kurikulum Merdeka',   'Kementerian Agama',        '2026-05-08', '2026-05-08', 'Selesai',  'Normal', '421.2', 'image')
ON CONFLICT (kode_agenda) DO NOTHING;

-- 17.4 Surat Keluar (4 data sesuai dummy) — tambah juga 3 data klasifikasi yang ada di page klasifikasi
INSERT INTO public.surat_keluar (kode_agenda, nomor_surat, perihal, tujuan, tanggal_surat, status, kode_klasifikasi) VALUES
  ('SK-2026-001', '421.2/100/SD.02/2026', 'Balasan Undangan Rakor BOS',                'Dinas Pendidikan Kota',    '2026-05-16', 'Terkirim',                     '421.2'),
  ('SK-2026-002', '421.2/099/SD.02/2026', 'Permohonan NUPTK Baru',                    'Dinas Pendidikan Kota',    '2026-05-15', 'Menunggu TTD Kepala Sekolah',  '800'),
  ('SK-2026-003', '421.2/098/SD.02/2026', 'Surat Pengantar SPJ Bulan April',           'Korwil Bidang Pendidikan', '2026-05-14', 'Terkirim',                     '900'),
  ('SK-2026-004', '005/097/SD.02/2026',   'Undangan Rapat Orang Tua Wali Kelas VI',   'Orang Tua/Wali Murid',    '2026-05-12', 'Terkirim',                     '000'),
  ('SK-2026-005', '800/022/SD.02/2026',   'Usulan Kenaikan Pangkat a.n Ahmad Riyadi', 'BKD Kota',                '2026-03-05', 'Terkirim',                     '800')
ON CONFLICT (kode_agenda) DO NOTHING;

-- 17.5 Arsip SK (4 data sesuai dummy)
INSERT INTO public.arsip_sk (kode_sk, nomor_sk, tentang, tanggal_ditetapkan, status, tahun_ajaran, penandatangan_nama, penandatangan_nip) VALUES
  ('SK-TGS-001', '800/150/SD.02/2026', 'SK Pembagian Tugas Mengajar Genap 2026',   '2026-01-02', 'Aktif',          '2025/2026', 'Drs. Budi Santoso, M.Pd', '19700101 199512 1 001'),
  ('SK-PAN-002', '800/152/SD.02/2026', 'SK Panitia PPDB Tahun 2026',               '2026-04-10', 'Aktif',          '2026/2027', 'Drs. Budi Santoso, M.Pd', '19700101 199512 1 001'),
  ('SK-EKS-003', '800/155/SD.02/2026', 'SK Pembina Ekstrakurikuler Pramuka',       '2026-01-05', 'Aktif',          '2025/2026', 'Drs. Budi Santoso, M.Pd', '19700101 199512 1 001'),
  ('SK-MUT-004', '824/010/SD.02/2025', 'SK Mutasi Siswa a.n Budi Santoso',         '2025-12-15', 'Arsip Terpusat', '2025/2026', 'Drs. Budi Santoso, M.Pd', '19700101 199512 1 001')
ON CONFLICT (kode_sk) DO NOTHING;

-- 17.6 Arsip Vital (4 data sesuai dummy)
INSERT INTO public.arsip_vital (kode_vital, nama_dokumen, tahun_terbit, lokasi_fisik, kondisi, level_keamanan) VALUES
  ('VTL-001', 'Sertifikat Hak Milik (Tanah Wakaf Sekolah)', '1975', 'Brankas Kepsek (Laci A)',              'Baik',        'Top Secret'),
  ('VTL-002', 'Akta Pendirian SD Negeri 02 Cibadak',        '1980', 'Brankas Kepsek (Laci B)',              'Kusam',       'Top Secret'),
  ('VTL-003', 'MoU Bantuan Gedung World Bank',               '2010', 'Lemari Besi TU (Rak 2)',               'Sangat Baik', 'Confidential'),
  ('VTL-004', 'Master Plan Renovasi Sekolah 2025',           '2024', 'Ruang Tata Usaha (Filling Cabinet C)', 'Sangat Baik', 'Restricted')
ON CONFLICT (kode_vital) DO NOTHING;

-- 17.7 SPPD (4 data sesuai dummy — join dengan pegawai, idempotent via ON CONFLICT)
INSERT INTO public.sppd (kode_sppd, pegawai_id, pegawai_nama, pegawai_jabatan, pegawai_nip, tujuan, keperluan, tanggal_berangkat, nominal_uang_harian, beban_anggaran, status)
SELECT 'SPD-001', p.id, p.nama, p.jabatan, p.nip,
  'Kantor Dinas Pendidikan Kota', 'Rakor BOS Dinas Pendidikan Kota',
  '2026-05-18', 150000, 'Dana BOS Reguler', 'Cair'::status_sppd
FROM public.pegawai p WHERE p.nama = 'Drs. Budi Santoso, M.Pd' LIMIT 1
ON CONFLICT (kode_sppd) DO NOTHING;

INSERT INTO public.sppd (kode_sppd, pegawai_id, pegawai_nama, pegawai_jabatan, pegawai_nip, tujuan, keperluan, tanggal_berangkat, nominal_uang_harian, beban_anggaran, status)
SELECT 'SPD-002', p.id, p.nama, p.jabatan, p.nip,
  'Hotel Aston, Pusat Kota', 'Bimtek Kurikulum Merdeka (Hotel Aston)',
  '2026-05-20', 350000, 'Dana BOS Reguler', 'Menunggu'::status_sppd
FROM public.pegawai p WHERE p.nama = 'Ahmad Riyadi, S.Pd' LIMIT 1
ON CONFLICT (kode_sppd) DO NOTHING;

INSERT INTO public.sppd (kode_sppd, pegawai_id, pegawai_nama, pegawai_jabatan, pegawai_nip, tujuan, keperluan, tanggal_berangkat, nominal_uang_harian, beban_anggaran, status)
SELECT 'SPD-003', p.id, p.nama, p.jabatan, p.nip,
  'SD Gugus I Kecamatan', 'Pertemuan KKG Gugus I',
  '2026-05-22', 100000, 'Dana BOS Reguler', 'Draf'::status_sppd
FROM public.pegawai p WHERE p.nama = 'Siti Nurhaliza, S.Pd' LIMIT 1
ON CONFLICT (kode_sppd) DO NOTHING;

INSERT INTO public.sppd (kode_sppd, pegawai_id, pegawai_nama, pegawai_jabatan, pegawai_nip, tujuan, keperluan, tanggal_berangkat, nominal_uang_harian, beban_anggaran, status)
SELECT 'SPD-004', p.id, p.nama, p.jabatan, p.nip,
  'Bank Jabar - Kantor Cabang Kota', 'Pencairan Dana BOS Bank Jabar',
  '2026-05-15', 50000, 'Dana BOS Reguler', 'Cair'::status_sppd
FROM public.pegawai p WHERE p.nama = 'Herman Mulyadi' LIMIT 1
ON CONFLICT (kode_sppd) DO NOTHING;

-- 17.8 Dokumentasi Kegiatan (6 data sesuai dummy) — hanya insert jika tabel kosong
INSERT INTO public.dokumentasi_kegiatan (judul, tanggal_kegiatan, tags, color_gradient)
SELECT judul, tanggal_kegiatan, tags, color_gradient
FROM (VALUES
  ('Upacara Hari Guru Nasional 2025',           '2025-11-25'::DATE, ARRAY['#Upacara','#Nasional'],    'from-blue-500 to-cyan-500'),
  ('Rapat Sosialisasi Dana BOS Tahap I',        '2026-02-10'::DATE, ARRAY['#Rapat','#Keuangan'],      'from-amber-500 to-orange-600'),
  ('Pelaksanaan ANBK Kelas 5',                  '2025-10-15'::DATE, ARRAY['#Akademik','#ANBK'],       'from-emerald-500 to-teal-600'),
  ('Juara 1 Lomba Pramuka Tingkat Kwarcab',     '2025-08-14'::DATE, ARRAY['#Pramuka','#Prestasi'],    'from-purple-500 to-pink-500'),
  ('Bimbingan Teknis Kurikulum Merdeka',        '2025-07-05'::DATE, ARRAY['#Bimtek','#Guru'],         'from-rose-500 to-red-600'),
  ('Kunjungan Pengawas Dinas Pendidikan',       '2026-01-20'::DATE, ARRAY['#Dinas','#Akreditasi'],    'from-slate-600 to-slate-800')
) AS v(judul, tanggal_kegiatan, tags, color_gradient)
WHERE NOT EXISTS (SELECT 1 FROM public.dokumentasi_kegiatan LIMIT 1);

-- 17.9 Tunjuk Silang — contoh relasi: Surat Masuk Rakor BOS → Surat Balasan Keluar → SPPD
INSERT INTO public.tunjuk_silang (source_type, source_id, source_nomor, source_perihal, target_type, target_id, target_nomor, target_perihal, tipe_hubungan, keterangan)
SELECT
  'surat_masuk', sm.id, sm.nomor_surat, sm.perihal,
  'surat_keluar', sk.id, sk.nomor_surat, sk.perihal,
  'Balasan'::jenis_hub_silang, 'Balasan kesediaan hadir Rakor BOS dari Dinas Pendidikan Kota'
FROM public.surat_masuk sm, public.surat_keluar sk
WHERE sm.kode_agenda = 'SM-2026-001' AND sk.kode_agenda = 'SK-2026-001'
ON CONFLICT (source_id, target_id) DO NOTHING;

INSERT INTO public.tunjuk_silang (source_type, source_id, source_nomor, source_perihal, target_type, target_id, target_nomor, target_perihal, tipe_hubungan, keterangan)
SELECT
  'surat_masuk', sm.id, sm.nomor_surat, sm.perihal,
  'sppd', sp.id, sp.kode_sppd, sp.keperluan,
  'Tindak Lanjut'::jenis_hub_silang, 'SPPD untuk menghadiri Rakor BOS'
FROM public.surat_masuk sm, public.sppd sp
WHERE sm.kode_agenda = 'SM-2026-001' AND sp.kode_sppd = 'SPD-001'
ON CONFLICT (source_id, target_id) DO NOTHING;

-- ================================================================
-- SECTION 18: FINAL COMMENTS / PANDUAN DEPLOYMENT
-- ================================================================

-- CARA DEPLOY:
-- 1. Buka Supabase Dashboard > SQL Editor
-- 2. Paste seluruh isi file ini, lalu klik "Run"
-- 3. Verifikasi tabel di Table Editor
-- 4. Buat bucket Storage via Dashboard > Storage (uncomment SECTION 16)
-- 5. Di project Next.js, tambahkan env:
--      NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
--      NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
--      SUPABASE_SERVICE_ROLE_KEY=... (server-side only, jangan expose ke client!)
-- 6. Install: npm install @supabase/supabase-js @supabase/ssr
-- 7. Untuk auth: aktifkan Email provider di Authentication > Providers
-- 8. Buat user admin pertama via Authentication > Users > Add User,
--    lalu update rolenya: UPDATE public.profiles SET role='admin' WHERE id='<uuid>';

-- CATATAN KEAMANAN:
-- - SUPABASE_SERVICE_ROLE_KEY hanya untuk server-side (API Routes/Server Actions)
-- - Selalu gunakan NEXT_PUBLIC_SUPABASE_ANON_KEY di client-side
-- - Arsip Vital hanya bisa diakses role 'admin' atau 'kepala_sekolah' (lihat RLS Section 9)
-- - Buat PIN arsip vital di environment variable, bukan hardcoded "1234"

-- ================================================================
-- END OF SCHEMA - arsip/supabase/schema.sql
-- ================================================================
