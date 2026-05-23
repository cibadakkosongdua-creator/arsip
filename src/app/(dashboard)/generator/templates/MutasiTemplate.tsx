import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL } from "@/lib/constants";

interface MutasiTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl?: string | null;
  stempelUrl?: string | null;
}

export default function MutasiTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: MutasiTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: "421.2/120/SD.02/2026",
    namaSiswa: "Ahmad Fikri",
    ttl: "Kab. Sukabumi, 15 Agustus 2015",
    nisn: "0154335167 / 1234",
    kelas: "V A (Lima A)",
    namaOrtu: "Budi Santoso",
    alasan: "Mengikuti Orang Tua Pindah Tugas",
    sekolahTujuan: "SD Negeri 5 Maju Jaya",
    alamatTujuan: "Kec. Harapan Baru, Kab. Sukabumi",
    tanggalSurat: "20 Mei 2026",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formNode = (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Nomor Surat
        </label>
        <Input
          name="nomor"
          value={formData.nomor}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Nama Siswa
          </label>
          <Input
            name="namaSiswa"
            value={formData.namaSiswa}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            NISN / NIS
          </label>
          <Input
            name="nisn"
            value={formData.nisn}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Tempat, Tanggal Lahir
          </label>
          <Input
            name="ttl"
            value={formData.ttl}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Kelas
          </label>
          <Input
            name="kelas"
            value={formData.kelas}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Nama Orang Tua
        </label>
        <Input
          name="namaOrtu"
          value={formData.namaOrtu}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Alasan Pindah
        </label>
        <Input
          name="alasan"
          value={formData.alasan}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Sekolah Tujuan
          </label>
          <Input
            name="sekolahTujuan"
            value={formData.sekolahTujuan}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Alamat Sekolah Tujuan
          </label>
          <Input
            name="alamatTujuan"
            value={formData.alamatTujuan}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Tanggal Surat
        </label>
        <Input
          name="tanggalSurat"
          value={formData.tanggalSurat}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
    </div>
  );

  const previewNode = (
    <div className="font-serif text-[12pt] leading-[1.6]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="text-center mb-10">
        <h3 className="font-bold uppercase text-[14pt] underline">
          SURAT KETERANGAN PINDAH SEKOLAH
        </h3>
        <p>Nomor: {formData.nomor}</p>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4 text-justify">
        <p>
          Yang bertanda tangan di bawah ini Kepala {SEKOLAH.nama},{" "}
          {SEKOLAH.kota}, dengan ini menerangkan bahwa:
        </p>

        <div className="pl-8 space-y-2 my-6">
          <div className="flex">
            <span className="w-48 inline-block">Nama Lengkap</span>
            <span className="mr-2">:</span>
            <strong>{formData.namaSiswa}</strong>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Tempat, Tanggal Lahir</span>
            <span className="mr-2">:</span>
            <span>{formData.ttl}</span>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">NISN / NIS</span>
            <span className="mr-2">:</span>
            <span>{formData.nisn}</span>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Siswa Kelas</span>
            <span className="mr-2">:</span>
            <span>{formData.kelas}</span>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Nama Orang Tua/Wali</span>
            <span className="mr-2">:</span>
            <span>{formData.namaOrtu}</span>
          </div>
        </div>

        <p>
          Sesuai dengan permohonan orang tua/wali siswa tersebut, yang
          bersangkutan telah mengajukan permohonan pindah sekolah dengan alasan:{" "}
          <strong>{formData.alasan}</strong>.
        </p>

        <p>
          Siswa tersebut telah disetujui untuk pindah dan akan melanjutkan
          pendidikannya ke:
        </p>

        <div className="pl-8 space-y-2 my-6">
          <div className="flex">
            <span className="w-48 inline-block">Nama Sekolah Tujuan</span>
            <span className="mr-2">:</span>
            <strong>{formData.sekolahTujuan}</strong>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Alamat Sekolah Tujuan</span>
            <span className="mr-2">:</span>
            <span className="flex-1">{formData.alamatTujuan}</span>
          </div>
        </div>

        <p>
          Bersama surat ini kami sertakan buku Laporan Hasil Belajar (Rapor) dan
          Surat Keterangan Kelakuan Baik. Kepada sekolah yang dituju, kami mohon
          bantuan agar siswa tersebut dapat diterima dan melanjutkan
          pendidikannya.
        </p>

        <p>
          Demikian surat keterangan pindah sekolah ini kami buat dengan
          sebenarnya untuk dapat dipergunakan sebagaimana mestinya.
        </p>
      </div>

      {/* ── TTD — orang tua (kiri) + kepala sekolah (kanan) ──────────────── */}
      <div className="mt-16 flex justify-between items-end font-serif text-[12pt] relative">
        {/* Left: Orang Tua / Wali + QR Code */}
        <div className="w-64 flex flex-col gap-8">
          <div>
            <p className="invisible">placeholder</p>
            <p>Orang Tua / Wali Siswa,</p>
            <div className="h-24 flex items-center justify-center relative">
              <span className="text-gray-300 italic text-sm absolute">
                Tanda Tangan
              </span>
            </div>
            <p className="font-bold underline">{formData.namaOrtu}</p>
          </div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>

        {/* Right: Kepala Sekolah via TtdStempel */}
        <TtdStempel
          ttdUrl={ttdUrl}
          stempelUrl={stempelUrl}
          namaKepsek={SEKOLAH.nama_kepsek}
          nipKepsek={SEKOLAH.nip_kepsek}
          kota={SEKOLAH.kota.replace("Kab. ", "")}
          tanggal={formData.tanggalSurat}
          jabatan="Kepala Sekolah"
        />
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
