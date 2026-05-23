import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Textarea } from "@/components/ui/textarea";

interface UndanganRapatTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function UndanganRapatTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: UndanganRapatTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `005/006/SD-02/${new Date().getFullYear()}`,
    sifat: "Penting",
    lampiran: "-",
    perihal: "Undangan Rapat Orang Tua / Wali Murid",
    kepada: "Orang Tua / Wali Murid Kelas I - VI",
    diTempat: "Tempat",
    hariTanggal: "Sabtu, 25 Mei 2026",
    waktu: "08.00 WIB s.d. Selesai",
    tempat: "Ruang Kelas SDN 02 Cibadak",
    agenda: "Sosialisasi Program Sekolah dan Persiapan Ujian Akhir Semester.",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formNode = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Nomor Surat</label>
          <Input name="nomor" value={formData.nomor} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Sifat</label>
          <Input name="sifat" value={formData.sifat} onChange={handleChange} />
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Perihal</label>
        <Input name="perihal" value={formData.perihal} onChange={handleChange} />
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Penerima Undangan</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Kepada Yth.</label>
          <Input name="kepada" value={formData.kepada} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Di (Lokasi)</label>
          <Input name="diTempat" value={formData.diTempat} onChange={handleChange} />
        </div>
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Detail Kegiatan</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Hari, Tanggal</label>
          <Input name="hariTanggal" value={formData.hariTanggal} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Waktu</label>
          <Input name="waktu" value={formData.waktu} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Tempat</label>
          <Input name="tempat" value={formData.tempat} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Agenda / Acara</label>
          <Textarea 
            name="agenda" 
            value={formData.agenda} 
            onChange={handleChange} 
            className="resize-none h-16"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tanggal Ditetapkan</label>
        <Input
          type="date"
          name="tanggalSurat"
          value={formData.tanggalSurat}
          onChange={handleChange}
        />
      </div>
    </div>
  );

  const previewNode = (
    <div className="mt-8 px-8 font-serif text-[12pt] leading-relaxed text-black">
      {/* ── HEADER ───────────────────────────────────────────────────────────── */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="w-20 align-top py-0.5">Nomor</td>
                <td className="w-4 align-top py-0.5">:</td>
                <td className="py-0.5">{formData.nomor}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5">Sifat</td>
                <td className="align-top py-0.5">:</td>
                <td className="py-0.5">{formData.sifat}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5">Lampiran</td>
                <td className="align-top py-0.5">:</td>
                <td className="py-0.5">{formData.lampiran}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5 font-bold">Perihal</td>
                <td className="align-top py-0.5 font-bold">:</td>
                <td className="py-0.5 font-bold">{formData.perihal}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="text-right">
          {SEKOLAH.kota.replace("Kab. ", "").replace("Kota ", "")}, {formatTanggalID(formData.tanggalSurat)}
        </div>
      </div>

      {/* ── PENERIMA ────────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <p>Kepada Yth.</p>
        <p className="font-bold">Bapak/Ibu {formData.kepada}</p>
        <p>di</p>
        <p className="indent-8">{formData.diTempat}</p>
      </div>

      {/* ── ISI SURAT ────────────────────────────────────────────────────────── */}
      <p className="text-justify mb-4">
        Assalamu&apos;alaikum Warahmatullahi Wabarakatuh,
      </p>
      <p className="text-justify mb-4">
        Salam silaturahmi kami sampaikan, semoga Bapak/Ibu senantiasa dalam lindungan Allah SWT dan sukses dalam menjalankan aktivitas sehari-hari.
      </p>
      <p className="text-justify mb-4">
        Sehubungan dengan akan dilaksanakannya <span className="font-bold">{formData.agenda}</span>, kami bermaksud mengundang Bapak/Ibu Orang Tua / Wali Murid untuk hadir pada rapat yang akan diselenggarakan pada:
      </p>

      <div className="ml-8 mb-4">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-32 align-top py-1">Hari, Tanggal</td>
              <td className="w-4 align-top py-1">:</td>
              <td className="font-bold py-1">{formData.hariTanggal}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Waktu</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.waktu}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Tempat</td>
              <td className="align-top py-1">:</td>
              <td className="font-semibold py-1">{formData.tempat}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Acara</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.agenda}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify mb-8">
        Mengingat pentingnya acara tersebut, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya. Demikian surat undangan ini kami sampaikan, atas perhatian dan kehadirannya kami ucapkan terima kasih.
      </p>
      <p className="text-justify mb-8">
        Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh.
      </p>

      {/* ── TTD ────────────────────────────────────────────────────────────── */}
      <div className="mt-12 flex justify-between items-end">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>
        <TtdStempel
          ttdUrl={ttdUrl}
          stempelUrl={stempelUrl}
          tanggal="" /* Tanggal sudah ada di atas (header kanan), jadi tidak dicetak lagi di bawah */
          namaKepsek={SEKOLAH.nama_kepsek}
          nipKepsek={SEKOLAH.nip_kepsek}
        />
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
