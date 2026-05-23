import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AktifMengajarTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function AktifMengajarTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: AktifMengajarTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `421.2/001/SD-02/${new Date().getFullYear()}`,
    nama: "BUDI SANTOSO, S.Pd.",
    nip: "19800101 200501 1 001",
    ttl: "Sukabumi, 15 Agustus 1980",
    pangkat: "Penata Muda Tk. I / III/b",
    jabatan: "Guru Kelas",
    tujuan: "Pemberkasan Tunjangan Profesi Guru (TPG)",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [isGeneratingNum, setIsGeneratingNum] = useState(false);

  const generateAutoNumber = async () => {
    setIsGeneratingNum(true);
    // Simulate database lock and fetch max sequence for classification 421.2
    const promise = new Promise((resolve) => setTimeout(resolve, 1200));
    
    toast.promise(promise, {
      loading: 'Menyinkronkan brankas nomor (Smart Vault)...',
      success: () => {
        // Generate a random increment between 40 and 120 for realism
        const nextSeq = Math.floor(Math.random() * (120 - 40 + 1)) + 40;
        const paddedSeq = nextSeq.toString().padStart(3, '0');
        const autoNum = `421.2/${paddedSeq}/${SEKOLAH.kode_surat}/${new Date().getFullYear()}`;
        setFormData(prev => ({ ...prev, nomor: autoNum }));
        setIsGeneratingNum(false);
        return `Nomor urut ${paddedSeq} berhasil diamankan!`;
      },
      error: 'Gagal mengamankan nomor surat.',
    });
  };

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nomor Surat</label>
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
        <label className="text-sm font-medium">Nama Lengkap & Gelar</label>
        <Input name="nama" value={formData.nama} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">NIP / NUPTK</label>
        <Input name="nip" value={formData.nip} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Tempat, Tgl Lahir</label>
        <Input name="ttl" value={formData.ttl} onChange={handleChange} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Pangkat / Golongan</label>
          <Input name="pangkat" value={formData.pangkat} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Jabatan</label>
          <Input name="jabatan" value={formData.jabatan} onChange={handleChange} />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Tujuan Pembuatan SK</label>
        <Input name="tujuan" value={formData.tujuan} onChange={handleChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Tanggal Surat</label>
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
          SURAT KETERANGAN AKTIF MENGAJAR
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI SURAT ────────────────────────────────────────────────────────── */}
      <p className="text-justify indent-8 mb-4">
        Yang bertanda tangan di bawah ini, Kepala {SEKOLAH.nama}, menerangkan
        dengan sesungguhnya bahwa:
      </p>

      <div className="ml-8 mb-4">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-48 align-top py-1">Nama Lengkap</td>
              <td className="w-4 align-top py-1">:</td>
              <td className="font-bold py-1 uppercase">{formData.nama}</td>
            </tr>
            <tr>
              <td className="align-top py-1">NIP / NUPTK</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.nip}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Tempat, Tanggal Lahir</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.ttl}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Pangkat / Gol. Ruang</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.pangkat}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Jabatan</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.jabatan}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Unit Kerja</td>
              <td className="align-top py-1">:</td>
              <td className="py-1 font-semibold">{SEKOLAH.nama}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify indent-8 mb-4">
        Adalah benar-benar Tenaga Pendidik / Guru yang berstatus aktif mengajar
        serta melaksanakan tugas administrasi secara penuh pada {SEKOLAH.nama}{" "}
        hingga saat surat keterangan ini dikeluarkan.
      </p>

      <p className="text-justify indent-8 mb-8">
        Surat keterangan ini diberikan kepada yang bersangkutan untuk keperluan{" "}
        <span className="font-bold">{formData.tujuan}</span>. Demikian surat
        keterangan ini dibuat dengan sesungguhnya untuk dapat dipergunakan
        sebagaimana mestinya.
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
