import { z } from "zod";

// ─── Pegawai Schema ─────────────────────────────────────────────────────────
export const pegawaiSchema = z.object({
  nama: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama terlalu panjang"),
  nip: z
    .string()
    .max(30, "NIP terlalu panjang")
    .optional()
    .or(z.literal("")),
  jabatan: z
    .string()
    .min(2, "Jabatan minimal 2 karakter")
    .max(80, "Jabatan terlalu panjang"),
  mapel: z.string().max(60, "Mata pelajaran terlalu panjang").optional().or(z.literal("")),
  status: z.enum(["PNS", "PPPK", "Honorer"] as const, {
    error: () => "Pilih status kepegawaian yang valid",
  }),
  golongan: z
    .string()
    .max(20, "Golongan terlalu panjang")
    .optional()
    .or(z.literal("")),
  tmt: z.string().optional().or(z.literal("")),
  kelengkapan: z
    .number({ error: () => "Harus berupa angka" })
    .min(0, "Minimal 0%")
    .max(100, "Maksimal 100%"),
});

export type PegawaiSchemaType = z.infer<typeof pegawaiSchema>;

// ─── Surat Masuk Schema ──────────────────────────────────────────────────────
export const suratMasukSchema = z.object({
  nomor_surat: z.string().min(1, "Nomor surat wajib diisi"),
  tanggal_surat: z.string().min(1, "Tanggal surat wajib diisi"),
  tanggal_terima: z.string().min(1, "Tanggal terima wajib diisi"),
  pengirim: z.string().min(2, "Nama pengirim minimal 2 karakter"),
  perihal: z.string().min(3, "Perihal minimal 3 karakter"),
  klasifikasi: z.string().optional().or(z.literal("")),
  disposisi: z.string().optional().or(z.literal("")),
  keterangan: z.string().optional().or(z.literal("")),
});

export type SuratMasukSchemaType = z.infer<typeof suratMasukSchema>;

// ─── Surat Keluar Schema ─────────────────────────────────────────────────────
export const suratKeluarSchema = z.object({
  nomor_surat: z.string().min(1, "Nomor surat wajib diisi"),
  tanggal_surat: z.string().min(1, "Tanggal surat wajib diisi"),
  tujuan: z.string().min(2, "Tujuan minimal 2 karakter"),
  perihal: z.string().min(3, "Perihal minimal 3 karakter"),
  klasifikasi: z.string().optional().or(z.literal("")),
  keterangan: z.string().optional().or(z.literal("")),
});

export type SuratKeluarSchemaType = z.infer<typeof suratKeluarSchema>;
