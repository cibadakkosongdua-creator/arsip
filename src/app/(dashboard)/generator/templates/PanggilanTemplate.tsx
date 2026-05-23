import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL } from "@/lib/constants";

interface PanggilanTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl?: string | null;
  stempelUrl?: string | null;
}

export default function PanggilanTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: PanggilanTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: "421.2/089/SD.02/2026",
    namaOrtu: "Bpk/Ibu Orang Tua Wali",
    namaSiswa: "Ahmad Fikri",
    kelas: "V A (Lima A)",
    hariTanggal: "Senin, 25 Mei 2026",
    waktu: "09.00 WIB - Selesai",
    bertemu: "Wali Kelas V",
    alasan: "Perkembangan Belajar Siswa",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /**
   * Extract the date portion from hariTanggal.
   * "Senin, 25 Mei 2026" → "25 Mei 2026"
   * "25 Mei 2026"        → "25 Mei 2026"
   */
  const tanggalSurat = formData.hariTanggal.includes(",")
    ? formData.hariTanggal.split(",").slice(1).join(",").trim()
    : formData.hariTanggal;

  const formNode = (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-2 gap-4">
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
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Tujuan (Yth.)
          </label>
          <Input
            name="namaOrtu"
            value={formData.namaOrtu}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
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
          Alasan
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
            Hari / Tanggal
          </label>
          <Input
            name="hariTanggal"
            value={formData.hariTanggal}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Waktu
          </label>
          <Input
            name="waktu"
            value={formData.waktu}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Menemui
        </label>
        <Input
          name="bertemu"
          value={formData.bertemu}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
    </div>
  );

  const previewNode = (
    <>
      {/* ── Surat header: nomor + kota/tanggal + penerima ─────────────────── */}
      <div className="flex justify-between font-serif text-[12pt] mb-8">
        <div className="space-y-1">
          <div className="flex">
            <span className="w-20 inline-block">Nomor</span>
            <span className="mr-2">:</span>
            <span>{formData.nomor}</span>
          </div>
          <div className="flex">
            <span className="w-20 inline-block">Lampiran</span>
            <span className="mr-2">:</span>
            <span>-</span>
          </div>
          <div className="flex">
            <span className="w-20 inline-block">Perihal</span>
            <span className="mr-2">:</span>
            <span className="font-bold underline">
              Panggilan Orang Tua / Wali Siswa
            </span>
          </div>
        </div>
        <div className="text-right space-y-1">
          <div>
            {SEKOLAH.kota}, {tanggalSurat}
          </div>
          <div className="text-left inline-block mt-4">
            Kepada Yth,
            <br />
            <strong>{formData.namaOrtu}</strong>
            <br />
            di Tempat
          </div>
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="font-serif text-[12pt] leading-[1.6] space-y-4 text-justify">
        <p>Dengan hormat,</p>
        <p>
          Puji syukur kita panjatkan kehadirat Tuhan Yang Maha Esa. Sehubungan
          dengan kegiatan belajar mengajar di {SEKOLAH.nama}, melalui surat ini
          kami bermaksud mengundang Bapak/Ibu/Wali murid dari siswa:
        </p>

        <div className="pl-8 space-y-1 my-4">
          <div className="flex">
            <span className="w-40 inline-block">Nama Lengkap</span>
            <span className="mr-2">:</span>
            <strong>{formData.namaSiswa}</strong>
          </div>
          <div className="flex">
            <span className="w-40 inline-block">Kelas</span>
            <span className="mr-2">:</span>
            <span>{formData.kelas}</span>
          </div>
        </div>

        <p>
          Untuk hadir ke sekolah guna bersilaturahmi dan membicarakan perihal{" "}
          <strong>{formData.alasan}</strong>. Adapun pertemuan tersebut insya
          Allah akan dilaksanakan pada:
        </p>

        <div className="pl-8 space-y-1 my-4">
          <div className="flex">
            <span className="w-40 inline-block">Hari, Tanggal</span>
            <span className="mr-2">:</span>
            <strong>{formData.hariTanggal}</strong>
          </div>
          <div className="flex">
            <span className="w-40 inline-block">Waktu</span>
            <span className="mr-2">:</span>
            <span>{formData.waktu}</span>
          </div>
          <div className="flex">
            <span className="w-40 inline-block">Tempat</span>
            <span className="mr-2">:</span>
            <span>Ruang Kelas / Ruang Guru</span>
          </div>
          <div className="flex">
            <span className="w-40 inline-block">Menemui</span>
            <span className="mr-2">:</span>
            <span>{formData.bertemu}</span>
          </div>
        </div>

        <p>
          Mengingat pentingnya pertemuan ini demi kelancaran dan perkembangan
          pendidikan putra/putri Bapak/Ibu di sekolah, kami sangat mengharapkan
          kehadiran Bapak/Ibu tepat pada waktunya.
        </p>
        <p>
          Demikian surat undangan ini kami sampaikan. Atas perhatian dan kerja
          sama yang baik dari Bapak/Ibu, kami ucapkan terima kasih.
        </p>
      </div>

      {/* ── TTD ────────────────────────────────────────────────────────────── */}
      <div className="mt-16 flex justify-between items-end font-serif text-[12pt]">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>
        <TtdStempel
          ttdUrl={ttdUrl}
          stempelUrl={stempelUrl}
          namaKepsek={SEKOLAH.nama_kepsek}
          nipKepsek={SEKOLAH.nip_kepsek}
          kota={SEKOLAH.kota.replace("Kab. ", "")}
          tanggal={tanggalSurat}
          jabatan="Kepala Sekolah"
        />
      </div>
    </>
  );

  return renderLayout(formNode, previewNode);
}
