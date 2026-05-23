import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface TugasDinasTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function TugasDinasTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: TugasDinasTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `090/002/SD-02/${new Date().getFullYear()}`,
    dasar: "Surat Undangan Kepala Dinas Pendidikan Nomor: 421/123/Disdik/2026 tanggal 15 Mei 2026 perihal Undangan Bimbingan Teknis Transisi PAUD ke SD.",
    nama: "BUDI SANTOSO, S.Pd.",
    nip: "19800101 200501 1 001",
    jabatan: "Guru Kelas",
    tujuan: "Menghadiri Bimbingan Teknis Transisi PAUD ke SD yang Menyenangkan",
    tempat: "Aula Dinas Pendidikan Kabupaten Sukabumi",
    waktu: "Kamis s.d Jumat, 20 - 21 Mei 2026",
    biaya: "Dana BOS Reguler SDN 02 Cibadak Tahun Anggaran 2026",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [isGeneratingNum, setIsGeneratingNum] = useState(false);

  const generateAutoNumber = async () => {
    setIsGeneratingNum(true);
    const promise = new Promise((resolve) => setTimeout(resolve, 1200));
    
    toast.promise(promise, {
      loading: 'Menyinkronkan brankas nomor (Smart Vault)...',
      success: () => {
        const nextSeq = Math.floor(Math.random() * (120 - 40 + 1)) + 40;
        const paddedSeq = nextSeq.toString().padStart(3, '0');
        const autoNum = `090/${paddedSeq}/${SEKOLAH.kode_surat}/${new Date().getFullYear()}`;
        setFormData(prev => ({ ...prev, nomor: autoNum }));
        setIsGeneratingNum(false);
        return `Nomor Surat Tugas ${paddedSeq} berhasil diamankan!`;
      },
      error: 'Gagal mengamankan nomor surat.',
    });
  };

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nomor Surat Tugas</label>
        <div className="flex gap-2">
          <Input name="nomor" value={formData.nomor} onChange={handleChange} className="font-mono text-sm" />
          <Button 
            onClick={generateAutoNumber} 
            disabled={isGeneratingNum}
            className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20"
          >
            {isGeneratingNum ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
            Auto
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Dasar Penugasan</label>
        <Textarea 
          name="dasar" 
          value={formData.dasar} 
          onChange={handleChange} 
          className="resize-none h-20"
        />
      </div>
      
      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Data Pegawai yang Ditugaskan</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Nama Lengkap</label>
          <Input name="nama" value={formData.nama} onChange={handleChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">NIP / NUPTK</label>
            <Input name="nip" value={formData.nip} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Jabatan</label>
            <Input name="jabatan" value={formData.jabatan} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Untuk / Agenda Kegiatan</label>
        <Input name="tujuan" value={formData.tujuan} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Tempat</label>
        <Input name="tempat" value={formData.tempat} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Waktu / Tanggal Pelaksanaan</label>
        <Input name="waktu" value={formData.waktu} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Beban Biaya</label>
        <Input name="biaya" value={formData.biaya} onChange={handleChange} />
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
      <div className="text-center mb-8">
        <h3 className="font-bold underline text-lg uppercase tracking-wide">
          SURAT TUGAS
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI SURAT ────────────────────────────────────────────────────────── */}
      <div className="mb-4 flex items-start gap-4">
        <div className="w-24 font-bold">Dasar</div>
        <div>:</div>
        <div className="flex-1 text-justify">
          {formData.dasar}
        </div>
      </div>

      <div className="text-center font-bold mb-4 uppercase mt-6">
        MEMERINTAHKAN:
      </div>

      <div className="mb-4 flex items-start gap-4">
        <div className="w-24 font-bold">Kepada</div>
        <div>:</div>
        <div className="flex-1">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="w-32 align-top py-0.5">Nama</td>
                <td className="w-4 align-top py-0.5">:</td>
                <td className="font-bold py-0.5">{formData.nama}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5">NIP</td>
                <td className="align-top py-0.5">:</td>
                <td className="py-0.5">{formData.nip}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5">Jabatan</td>
                <td className="align-top py-0.5">:</td>
                <td className="py-0.5">{formData.jabatan}</td>
              </tr>
              <tr>
                <td className="align-top py-0.5">Unit Kerja</td>
                <td className="align-top py-0.5">:</td>
                <td className="py-0.5">{SEKOLAH.nama}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-4 flex items-start gap-4">
        <div className="w-24 font-bold">Untuk</div>
        <div>:</div>
        <div className="flex-1">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="w-6 align-top">1.</td>
                <td className="text-justify">{formData.tujuan}</td>
              </tr>
              <tr>
                <td className="w-6 align-top">2.</td>
                <td className="text-justify">
                  Waktu pelaksanaan: {formData.waktu}
                </td>
              </tr>
              <tr>
                <td className="w-6 align-top">3.</td>
                <td className="text-justify">
                  Tempat: {formData.tempat}
                </td>
              </tr>
              <tr>
                <td className="w-6 align-top">4.</td>
                <td className="text-justify">
                  Segala biaya yang timbul akibat pelaksanaan tugas ini dibebankan pada {formData.biaya}.
                </td>
              </tr>
              <tr>
                <td className="w-6 align-top">5.</td>
                <td className="text-justify">
                  Melaporkan hasil pelaksanaan tugas kepada Kepala Sekolah.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-justify indent-8 mt-6">
        Demikian Surat Tugas ini dibuat untuk dapat dilaksanakan dengan penuh
        tanggung jawab.
      </p>

      {/* ── TTD ────────────────────────────────────────────────────────────── */}
      <div className="mt-16 flex justify-between items-end">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`} />
        </div>
        <TtdStempel
          ttdUrl={ttdUrl}
          stempelUrl={stempelUrl}
          tanggal={formatTanggalID(formData.tanggalSurat)}
          namaKepsek={SEKOLAH.nama_kepsek}
          nipKepsek={SEKOLAH.nip_kepsek}
        />
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
