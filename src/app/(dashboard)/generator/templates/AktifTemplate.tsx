import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL } from "@/lib/constants";

interface AktifTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl?: string | null;
  stempelUrl?: string | null;
}

export default function AktifTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: AktifTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: "421.2/115/SD.02/2026",
    namaSiswa: "Ahmad Fikri",
    ttl: "Kab. Sukabumi, 15 Agustus 2015",
    nisn: "0154335167 / 1234",
    kelas: "V A (Lima A)",
    namaOrtu: "Budi Santoso",
    pekerjaan: "PNS",
    alamat: "Jl. Merdeka No. 45, Kec. Harapan, Kab. Sukabumi",
    keperluan: "Pengurusan Tunjangan Anak / BPJS Kesehatan",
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
      <div className="grid grid-cols-2 gap-4">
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
            Pekerjaan
          </label>
          <Input
            name="pekerjaan"
            value={formData.pekerjaan}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Alamat
        </label>
        <Input
          name="alamat"
          value={formData.alamat}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Keperluan
        </label>
        <Input
          name="keperluan"
          value={formData.keperluan}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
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
          SURAT KETERANGAN AKTIF BELAJAR
        </h3>
        <p>Nomor: {formData.nomor}</p>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4 text-justify">
        <p>
          Yang bertanda tangan di bawah ini Kepala {SEKOLAH.nama},{" "}
          {SEKOLAH.kota}, menerangkan dengan sebenarnya bahwa:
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
            <span className="w-48 inline-block">Kelas</span>
            <span className="mr-2">:</span>
            <span>{formData.kelas}</span>
          </div>
        </div>

        <p>
          Adalah benar nama tersebut di atas merupakan siswa aktif di{" "}
          {SEKOLAH.nama} pada Tahun Ajaran 2025/2026.
        </p>

        <p>
          Anak tersebut di atas adalah anak kandung / anak tiri / anak angkat
          dari:
        </p>

        <div className="pl-8 space-y-2 my-6">
          <div className="flex">
            <span className="w-48 inline-block">Nama Orang Tua/Wali</span>
            <span className="mr-2">:</span>
            <strong>{formData.namaOrtu}</strong>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Pekerjaan</span>
            <span className="mr-2">:</span>
            <span>{formData.pekerjaan}</span>
          </div>
          <div className="flex">
            <span className="w-48 inline-block">Alamat</span>
            <span className="mr-2">:</span>
            <span className="flex-1">{formData.alamat}</span>
          </div>
        </div>

        <p>
          Surat keterangan ini diberikan untuk keperluan:{" "}
          <strong>{formData.keperluan}</strong>.
        </p>

        <p>
          Demikian surat keterangan ini kami buat dengan sebenarnya agar dapat
          dipergunakan sebagaimana mestinya.
        </p>
      </div>

      {/* ── TTD ────────────────────────────────────────────────────────────── */}
      <div className="mt-16 flex justify-between items-end">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>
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
