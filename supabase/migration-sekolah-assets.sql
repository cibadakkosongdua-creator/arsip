-- ================================================================
-- MIGRATION: Tambah kolom aset sekolah ke sekolah_info
-- Versi  : 1.0.0
-- Tanggal: 2025-06-01
--
-- Jalankan di: Supabase Dashboard > SQL Editor
-- Atau via CLI: psql $DATABASE_URL -f migration-sekolah-assets.sql
--
-- Tujuan:
--   • Menambah 3 kolom path file di tabel sekolah_info
--   • Membuat private bucket "sekolah-assets" di Supabase Storage
--   • Mengatur RLS policies untuk akses read/upload/delete
-- ================================================================


-- ================================================================
-- BAGIAN 1: KOLOM TABEL sekolah_info
-- ================================================================

-- Tambah kolom untuk menyimpan path file di Supabase Storage.
-- IF NOT EXISTS memastikan migrasi aman dijalankan berulang kali.
ALTER TABLE public.sekolah_info
  ADD COLUMN IF NOT EXISTS kop_surat_path  TEXT,
  ADD COLUMN IF NOT EXISTS ttd_kepsek_path TEXT,
  ADD COLUMN IF NOT EXISTS stempel_path    TEXT;

-- Komentar untuk dokumentasi skema
COMMENT ON COLUMN public.sekolah_info.kop_surat_path  IS
  'Path file kop surat di bucket sekolah-assets. Contoh: kop/kop-surat.png';
COMMENT ON COLUMN public.sekolah_info.ttd_kepsek_path IS
  'Path file TTD kepala sekolah di bucket sekolah-assets (PNG transparan). Contoh: ttd/ttd-kepsek.png';
COMMENT ON COLUMN public.sekolah_info.stempel_path    IS
  'Path file stempel sekolah di bucket sekolah-assets (PNG transparan). Contoh: stempel/stempel-sekolah.png';


-- ================================================================
-- BAGIAN 2: STORAGE BUCKET
--
-- Catatan: Supabase Storage bucket sebaiknya dibuat via Dashboard
-- (Storage > New Bucket) agar tidak konflik dengan migrasi lain.
-- SQL di bawah bisa dipakai sebagai alternatif.
-- ================================================================

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'sekolah-assets',
  'sekolah-assets',
  FALSE,                                              -- PRIVATE: akses hanya via signed URL
  5242880,                                            -- 5 MB max per file (batas terbesar = kop surat)
  ARRAY['image/png', 'image/jpeg', 'image/webp']     -- format yang diizinkan
)
ON CONFLICT (id) DO NOTHING;


-- ================================================================
-- BAGIAN 3: ROW-LEVEL SECURITY — storage.objects
--
-- Pastikan RLS aktif pada storage.objects (sudah aktif secara
-- default di Supabase). Policies di bawah ditambahkan secara
-- inkremental dengan CREATE POLICY ... IF NOT EXISTS (Postgres 16+).
--
-- Untuk Postgres < 16, uncomment blok DROP POLICY di atas setiap
-- CREATE POLICY agar tidak terjadi duplikasi saat re-run.
-- ================================================================

-- ── Policy 1: READ — semua authenticated user bisa baca via signed URL ──────
-- DROP POLICY IF EXISTS "sekolah_assets_read_authenticated" ON storage.objects;
CREATE POLICY "sekolah_assets_read_authenticated"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'sekolah-assets');


-- ── Policy 2: INSERT — hanya admin atau kepala_sekolah bisa upload ───────────
-- DROP POLICY IF EXISTS "sekolah_assets_upload_admin" ON storage.objects;
CREATE POLICY "sekolah_assets_upload_admin"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'sekolah-assets'
    AND EXISTS (
      SELECT 1
      FROM   public.profiles
      WHERE  id   = auth.uid()
        AND  role IN ('admin', 'kepala_sekolah')
    )
  );


-- ── Policy 3: UPDATE — sama seperti INSERT (upsert dari API route) ────────────
-- DROP POLICY IF EXISTS "sekolah_assets_update_admin" ON storage.objects;
CREATE POLICY "sekolah_assets_update_admin"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'sekolah-assets'
    AND EXISTS (
      SELECT 1
      FROM   public.profiles
      WHERE  id   = auth.uid()
        AND  role IN ('admin', 'kepala_sekolah')
    )
  );


-- ── Policy 4: DELETE — hanya admin yang boleh hapus ─────────────────────────
-- DROP POLICY IF EXISTS "sekolah_assets_delete_admin" ON storage.objects;
CREATE POLICY "sekolah_assets_delete_admin"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'sekolah-assets'
    AND EXISTS (
      SELECT 1
      FROM   public.profiles
      WHERE  id   = auth.uid()
        AND  role = 'admin'
    )
  );


-- ================================================================
-- BAGIAN 4: HELPER FUNCTION — get_sekolah_asset_url()
--
-- Fungsi RPC opsional: kembalikan signed URL dari server-side
-- (alternatif dari API route /api/assets).
-- Gunakan bila ingin memanggil langsung dari Supabase client
-- tanpa melalui Next.js API route.
-- ================================================================

CREATE OR REPLACE FUNCTION public.get_sekolah_asset_url(
  p_type TEXT            -- 'kop' | 'ttd' | 'stempel'
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER                         -- jalankan sebagai pemilik fungsi (service role)
SET search_path = public
AS $$
DECLARE
  v_column TEXT;
  v_path   TEXT;
  v_url    TEXT;
BEGIN
  -- Validasi tipe
  IF p_type NOT IN ('kop', 'ttd', 'stempel') THEN
    RAISE EXCEPTION 'Tipe tidak valid: %. Gunakan kop | ttd | stempel', p_type;
  END IF;

  -- Pilih kolom yang sesuai
  v_column := CASE p_type
    WHEN 'kop'     THEN 'kop_surat_path'
    WHEN 'ttd'     THEN 'ttd_kepsek_path'
    WHEN 'stempel' THEN 'stempel_path'
  END;

  -- Ambil path dari sekolah_info (singleton — ambil baris pertama)
  EXECUTE format(
    'SELECT %I FROM public.sekolah_info LIMIT 1',
    v_column
  ) INTO v_path;

  IF v_path IS NULL THEN
    RETURN NULL;
  END IF;

  -- Buat signed URL (berlaku 1 jam = 3600 detik)
  -- Catatan: extensions.storage hanya tersedia di Supabase Postgres
  SELECT extensions.storage.signed_url('sekolah-assets', v_path, 3600)
  INTO v_url;

  RETURN v_url;
END;
$$;

COMMENT ON FUNCTION public.get_sekolah_asset_url(TEXT) IS
  'RPC: kembalikan signed URL aset sekolah dari Supabase Storage. '
  'Parameter: kop | ttd | stempel. URL berlaku 1 jam.';


-- ================================================================
-- BAGIAN 5: VERIFIKASI
-- Jalankan query di bawah untuk memastikan migrasi berhasil.
-- ================================================================

-- Cek kolom baru di sekolah_info
SELECT
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name   = 'sekolah_info'
  AND column_name  IN ('kop_surat_path', 'ttd_kepsek_path', 'stempel_path')
ORDER BY column_name;

-- Cek bucket telah dibuat
SELECT
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets
WHERE id = 'sekolah-assets';

-- Cek RLS policies
SELECT
  policyname,
  cmd,
  roles,
  qual
FROM pg_policies
WHERE tablename  = 'objects'
  AND schemaname = 'storage'
  AND policyname LIKE 'sekolah_assets_%'
ORDER BY policyname;


-- ================================================================
-- CATATAN DEPLOYMENT
-- ================================================================
--
-- 1. Jalankan migrasi ini SETELAH schema utama (schema.sql) sudah
--    terpasang, karena bergantung pada tabel:
--      • public.sekolah_info
--      • public.profiles  (dengan kolom `role`)
--
-- 2. API Route /api/assets menggunakan SUPABASE_SERVICE_ROLE_KEY
--    (server-side) sehingga melewati RLS. Pastikan key ini hanya
--    ada di .env.local dan TIDAK pernah di-commit ke repository.
--
-- 3. Signed URL dari Storage berlaku 1 jam. Hook use-sekolah-assets
--    di Next.js mem-cache URL di sisi server (in-memory, 55 menit)
--    untuk mengurangi beban API.
--
-- 4. Bucket bersifat PRIVATE. Gambar tidak bisa diakses via URL
--    publik biasa — selalu gunakan signed URL yang dibuat oleh
--    API route atau fungsi RPC get_sekolah_asset_url().
--
-- ================================================================
