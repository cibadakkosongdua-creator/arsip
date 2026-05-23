import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { MagneticWrapper } from "@/components/ui/magnetic-wrapper";
import { Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface SklTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function SklTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: SklTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `421.2/.../${SEKOLAH.kode_surat}/2026`,
    namaSiswa: "Ahmad Fauzi",
    tempatLahir: "Jakarta",
    tanggalLahir: "2013-05-14",
    nisn: "0134567890",
    nis: "20260123",
    tahunAjaran: "2025/2026",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const [isGeneratingNum, setIsGeneratingNum] = useState(false);

  const generateAutoNumber = async () => {
    setIsGeneratingNum(true);
    const promise = new Promise((resolve) => setTimeout(resolve, 1200));
    toast.promise(promise, {
      loading: 'Mencari nomor SKL di brankas digital...',
      success: () => {
        const nextSeq = Math.floor(Math.random() * 50) + 10;
        const paddedSeq = nextSeq.toString().padStart(3, '0');
        const autoNum = `421.2/${paddedSeq}/${SEKOLAH.kode_surat}/${new Date().getFullYear()}`;
        setFormData(prev => ({ ...prev, nomor: autoNum }));
        setIsGeneratingNum(false);
        return `Nomor SKL ${paddedSeq} berhasil diamankan!`;
      },
      error: 'Gagal mengamankan nomor surat.',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nomor Surat SKL</label>
        <div className="flex gap-2">
          <Input name="nomor" value={formData.nomor} onChange={handleChange} className="font-mono text-sm" />
          <MagneticWrapper>
            <Button 
              onClick={generateAutoNumber} 
              disabled={isGeneratingNum}
              className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20"
            >
              {isGeneratingNum ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
              Auto
            </Button>
          </MagneticWrapper>
        </div>
      </div>
      
      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Data Identitas Siswa</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Nama Lengkap Siswa</label>
          <Input name="namaSiswa" value={formData.namaSiswa} onChange={handleChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Tempat Lahir</label>
            <Input name="tempatLahir" value={formData.tempatLahir} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tanggal Lahir</label>
            <Input type="date" name="tanggalLahir" value={formData.tanggalLahir} onChange={handleChange} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">NISN</label>
            <Input name="nisn" value={formData.nisn} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">NIS / No. Induk</label>
            <Input name="nis" value={formData.nis} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tahun Ajaran Kelulusan</label>
        <Input name="tahunAjaran" value={formData.tahunAjaran} onChange={handleChange} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Tanggal Dikeluarkan</label>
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
        <h3 className="font-bold underline text-xl uppercase tracking-wider">
          SURAT KETERANGAN LULUS (SKL)
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI ────────────────────────────────────────────────────────── */}
      <p className="text-justify indent-8 mb-4">
        Yang bertanda tangan di bawah ini, Kepala {SEKOLAH.nama}, {SEKOLAH.kota}, Provinsi Jawa Barat, dengan ini menerangkan bahwa:
      </p>

      <div className="ml-8 mb-6">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-48 py-1">Nama Lengkap</td>
              <td className="w-4 py-1">:</td>
              <td className="py-1 font-bold">{formData.namaSiswa}</td>
            </tr>
            <tr>
              <td className="py-1">Tempat, Tanggal Lahir</td>
              <td className="py-1">:</td>
              <td className="py-1">{formData.tempatLahir}, {formatTanggalID(formData.tanggalLahir)}</td>
            </tr>
            <tr>
              <td className="py-1">Nomor Induk Siswa (NIS)</td>
              <td className="py-1">:</td>
              <td className="py-1">{formData.nis}</td>
            </tr>
            <tr>
              <td className="py-1">NISN</td>
              <td className="py-1">:</td>
              <td className="py-1">{formData.nisn}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify indent-8 mb-4">
        Berdasarkan hasil Rapat Pleno Dewan Guru {SEKOLAH.nama} tentang Kelulusan Peserta Didik Tahun Ajaran {formData.tahunAjaran}, siswa yang namanya tersebut di atas dinyatakan:
      </p>

      <div className="flex justify-center my-8">
        <div className="border-4 border-black px-12 py-3">
          <h2 className="text-2xl font-black tracking-widest uppercase">L u l u s</h2>
        </div>
      </div>

      <p className="text-justify indent-8 mb-12">
        Demikian Surat Keterangan Lulus ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya. Surat Keterangan ini berlaku sementara sampai dengan diterbitkannya Ijazah asli.
      </p>

      {/* ── TTD & QR CODE ────────────────────────────────────────────── */}
      <div className="flex justify-between items-end px-8 mt-12 mb-8">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/SKL-${formData.nisn}`} />
        </div>
        <div className="w-64 text-center">
          <TtdStempel
            ttdUrl={ttdUrl}
            stempelUrl={stempelUrl}
            tanggal={formData.tanggalSurat}
            namaKepsek={SEKOLAH.nama_kepsek}
            nipKepsek={SEKOLAH.nip_kepsek}
          />
        </div>
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
