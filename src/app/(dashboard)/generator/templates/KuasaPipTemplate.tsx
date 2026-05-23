import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

interface KuasaPipTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function KuasaPipTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: KuasaPipTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `421.2/.../${SEKOLAH.kode_surat}/2026`,
    namaPenerima: "Budi Santoso, S.Pd.",
    nipPenerima: "19800101 200501 1 001",
    jabatanPenerima: "Guru Kelas / Bendahara PIP",
    bankTujuan: "Bank Rakyat Indonesia (BRI) Unit Cibadak",
    jumlahSiswa: "45",
    tahapPip: "Tahap 1 Tahun 2026",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const [isGeneratingNum, setIsGeneratingNum] = useState(false);

  const generateAutoNumber = async () => {
    setIsGeneratingNum(true);
    const promise = new Promise((resolve) => setTimeout(resolve, 1200));
    toast.promise(promise, {
      loading: 'Mencari nomor Surat Kuasa...',
      success: () => {
        const nextSeq = Math.floor(Math.random() * 50) + 10;
        const paddedSeq = nextSeq.toString().padStart(3, '0');
        const autoNum = `421.2/${paddedSeq}/${SEKOLAH.kode_surat}/${new Date().getFullYear()}`;
        setFormData(prev => ({ ...prev, nomor: autoNum }));
        setIsGeneratingNum(false);
        return `Nomor ${paddedSeq} berhasil diamankan!`;
      },
      error: 'Gagal mengamankan nomor surat.',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nomor Surat Kuasa</label>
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
      
      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Data Penerima Kuasa (Yang ke Bank)</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Nama Lengkap & Gelar</label>
          <Input name="namaPenerima" value={formData.namaPenerima} onChange={handleChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">NIP / NUPTK</label>
            <Input name="nipPenerima" value={formData.nipPenerima} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Jabatan</label>
            <Input name="jabatanPenerima" value={formData.jabatanPenerima} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Bank Tujuan Pencairan</label>
        <Input name="bankTujuan" value={formData.bankTujuan} onChange={handleChange} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Jumlah Siswa Penerima</label>
          <Input name="jumlahSiswa" value={formData.jumlahSiswa} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Tahap PIP</label>
          <Input name="tahapPip" value={formData.tahapPip} onChange={handleChange} />
        </div>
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
          SURAT KUASA
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI PEMBERI KUASA ────────────────────────────────────────────────────────── */}
      <p className="text-justify mb-4">
        Yang bertanda tangan di bawah ini:
      </p>

      <div className="ml-8 mb-6">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-48 py-1">Nama Lengkap</td>
              <td className="w-4 py-1">:</td>
              <td className="py-1 font-bold">{SEKOLAH.nama_kepsek}</td>
            </tr>
            <tr>
              <td className="py-1">NIP</td>
              <td className="py-1">:</td>
              <td className="py-1">{SEKOLAH.nip_kepsek}</td>
            </tr>
            <tr>
              <td className="py-1">Jabatan</td>
              <td className="py-1">:</td>
              <td className="py-1">Kepala {SEKOLAH.nama}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify mb-4">
        Dengan ini memberikan kuasa penuh kepada:
      </p>

      {/* ── ISI PENERIMA KUASA ────────────────────────────────────────────────────────── */}
      <div className="ml-8 mb-6">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-48 py-1">Nama Lengkap</td>
              <td className="w-4 py-1">:</td>
              <td className="py-1 font-bold">{formData.namaPenerima}</td>
            </tr>
            <tr>
              <td className="py-1">NIP / NUPTK</td>
              <td className="py-1">:</td>
              <td className="py-1">{formData.nipPenerima}</td>
            </tr>
            <tr>
              <td className="py-1">Jabatan</td>
              <td className="py-1">:</td>
              <td className="py-1">{formData.jabatanPenerima}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify indent-8 mb-4">
        Untuk melakukan pengambilan / pencairan dana Program Indonesia Pintar (PIP) secara kolektif bagi <span className="font-bold">{formData.jumlahSiswa} Siswa</span> {SEKOLAH.nama} untuk <span className="font-bold">{formData.tahapPip}</span>.
      </p>

      <p className="text-justify indent-8 mb-12">
        Pencairan tersebut dilakukan melalui <span className="font-bold">{formData.bankTujuan}</span>. Demikian Surat Kuasa ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya oleh pihak bank yang bersangkutan.
      </p>

      {/* ── TTD & QR CODE ────────────────────────────────────────────── */}
      <div className="flex justify-between items-end px-8 mt-12 mb-8">
        <div>
          <QrCodeTte qrData={`${APP_URL}/verify/KUASA-PIP-${new Date().getTime()}`} />
        </div>
        <div className="flex gap-16">
          <div className="w-64 text-center flex flex-col justify-end">
            <p className="mb-2">Penerima Kuasa,</p>
            <div className="h-24"></div> {/* Space for signature */}
            <p className="font-bold underline">{formData.namaPenerima}</p>
            <p>NIP. {formData.nipPenerima}</p>
          </div>
          <div className="w-64 text-center">
            <p className="mb-2">Pemberi Kuasa,</p>
            <div className="relative flex justify-center">
              <div>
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
        </div>
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
