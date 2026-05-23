import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL } from "@/lib/constants";

interface TppkTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl?: string | null;
  stempelUrl?: string | null;
}

export default function TppkTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: TppkTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: "800/045/SD.02/2026",
    tahunAjaran: "2026/2027",
    tanggalDitetapkan: "17 Juli 2026",
    ketuaTppk: "Ahmad Riyadi, S.Pd (Guru)",
    anggota1: "Siti Nurhaliza, S.Pd (Guru)",
    anggota2: "H. Mustofa (Komite Sekolah)",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formNode = (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Nomor SK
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
            Tahun Ajaran
          </label>
          <Input
            name="tahunAjaran"
            value={formData.tahunAjaran}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Tanggal Ditetapkan
        </label>
        <Input
          name="tanggalDitetapkan"
          value={formData.tanggalDitetapkan}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase">
          Ketua TPPK
        </label>
        <Input
          name="ketuaTppk"
          value={formData.ketuaTppk}
          onChange={handleChange}
          className="bg-slate-50 dark:bg-zinc-900/50"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Anggota 1
          </label>
          <Input
            name="anggota1"
            value={formData.anggota1}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">
            Anggota 2 (Komite)
          </label>
          <Input
            name="anggota2"
            value={formData.anggota2}
            onChange={handleChange}
            className="bg-slate-50 dark:bg-zinc-900/50"
          />
        </div>
      </div>
    </div>
  );

  const previewNode = (
    <div className="font-serif text-[11pt] leading-[1.4]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="text-center mb-6">
        <h3 className="font-bold uppercase underline">
          KEPUTUSAN KEPALA {SEKOLAH.nama.toUpperCase()}
        </h3>
        <p>Nomor: {formData.nomor}</p>
        <h3 className="font-bold uppercase mt-4 mb-2">
          TENTANG
          <br />
          PEMBENTUKAN TIM PENCEGAHAN DAN PENANGANAN KEKERASAN (TPPK)
          <br />
          TAHUN AJARAN {formData.tahunAjaran}
        </h3>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4 text-justify">
        <div className="flex">
          <span className="w-28 shrink-0 font-bold">Menimbang</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1 space-y-1">
            <p>
              a. Bahwa untuk menciptakan lingkungan sekolah yang aman, nyaman,
              dan bebas dari segala bentuk kekerasan, perlu dibentuk Tim
              Pencegahan dan Penanganan Kekerasan (TPPK) di {SEKOLAH.nama};
            </p>
            <p>
              b. Bahwa berdasarkan pertimbangan sebagaimana dimaksud pada huruf
              a, perlu menetapkan Keputusan Kepala Sekolah tentang Pembentukan
              TPPK.
            </p>
          </div>
        </div>

        <div className="flex">
          <span className="w-28 shrink-0 font-bold">Mengingat</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1 space-y-1">
            <p>
              1. Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan
              Nasional;
            </p>
            <p>
              2. Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi
              Nomor 46 Tahun 2023 tentang Pencegahan dan Penanganan Kekerasan di
              Lingkungan Satuan Pendidikan.
            </p>
          </div>
        </div>

        <div className="text-center font-bold my-6">MEMUTUSKAN</div>

        <div className="flex">
          <span className="w-28 shrink-0 font-bold">Menetapkan</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1" />
        </div>

        <div className="flex">
          <span className="w-28 shrink-0">PERTAMA</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1">
            Membentuk Tim Pencegahan dan Penanganan Kekerasan (TPPK){" "}
            {SEKOLAH.nama} Tahun Ajaran {formData.tahunAjaran} dengan susunan
            keanggotaan sebagaimana tercantum dalam lampiran keputusan ini.
          </div>
        </div>

        <div className="flex">
          <span className="w-28 shrink-0">KEDUA</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1">
            TPPK bertugas untuk melaksanakan pencegahan dan penanganan kasus
            kekerasan di lingkungan {SEKOLAH.nama} sesuai dengan pedoman yang
            ditetapkan oleh Kementerian Pendidikan.
          </div>
        </div>

        <div className="flex">
          <span className="w-28 shrink-0">KETIGA</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1">
            Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan
            pada anggaran sekolah yang relevan (BOS).
          </div>
        </div>

        <div className="flex">
          <span className="w-28 shrink-0">KEEMPAT</span>
          <span className="w-4 shrink-0">:</span>
          <div className="flex-1">
            Keputusan ini mulai berlaku sejak tanggal ditetapkan, dengan
            ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana
            mestinya.
          </div>
        </div>
      </div>

      {/* ── TTD Kepala Sekolah ─────────────────────────────────────────────── */}
      <div className="mt-8 flex justify-between items-end">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>
        <TtdStempel
          ttdUrl={ttdUrl}
          stempelUrl={stempelUrl}
          namaKepsek={SEKOLAH.nama_kepsek}
          nipKepsek={SEKOLAH.nip_kepsek}
          kota={SEKOLAH.kota.replace("Kab. ", "")}
          tanggal={formData.tanggalDitetapkan}
          jabatan="Kepala Sekolah"
        />
      </div>

      {/* ── Lampiran ──────────────────────────────────────────────────────── */}
      <div className="mt-12 border-t-[3px] border-double border-black pt-8">
        <h3 className="font-bold uppercase text-center mb-6">
          LAMPIRAN KEPUTUSAN KEPALA SEKOLAH
          <br />
          SUSUNAN TIM PENCEGAHAN DAN PENANGANAN KEKERASAN (TPPK)
        </h3>

        <table className="w-full border-collapse border border-black text-left mb-8">
          <thead>
            <tr>
              <th className="border border-black px-4 py-2 w-12 text-center">
                No
              </th>
              <th className="border border-black px-4 py-2">Nama Lengkap</th>
              <th className="border border-black px-4 py-2">
                Jabatan dalam Tim
              </th>
              <th className="border border-black px-4 py-2">Unsur</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black px-4 py-2 text-center">1</td>
              <td className="border border-black px-4 py-2">
                {formData.ketuaTppk.split(" (")[0]}
              </td>
              <td className="border border-black px-4 py-2">Ketua</td>
              <td className="border border-black px-4 py-2">Pendidik</td>
            </tr>
            <tr>
              <td className="border border-black px-4 py-2 text-center">2</td>
              <td className="border border-black px-4 py-2">
                {formData.anggota1.split(" (")[0]}
              </td>
              <td className="border border-black px-4 py-2">Anggota</td>
              <td className="border border-black px-4 py-2">Pendidik</td>
            </tr>
            <tr>
              <td className="border border-black px-4 py-2 text-center">3</td>
              <td className="border border-black px-4 py-2">
                {formData.anggota2.split(" (")[0]}
              </td>
              <td className="border border-black px-4 py-2">Anggota</td>
              <td className="border border-black px-4 py-2">Komite Sekolah</td>
            </tr>
          </tbody>
        </table>

        {/* TTD Lampiran */}
        <div className="flex justify-between items-end">
          <div>
            <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
          </div>
          <TtdStempel
            ttdUrl={ttdUrl}
            stempelUrl={stempelUrl}
            namaKepsek={SEKOLAH.nama_kepsek}
            nipKepsek={SEKOLAH.nip_kepsek}
            kota={SEKOLAH.kota.replace("Kab. ", "")}
            tanggal={formData.tanggalDitetapkan}
            jabatan="Kepala Sekolah"
          />
        </div>
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
