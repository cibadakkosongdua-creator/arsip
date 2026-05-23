import { useState } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Bot, Send } from "lucide-react";
import { toast } from "sonner";

interface BeritaAcaraTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function BeritaAcaraTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: BeritaAcaraTemplateProps) {
  const [formData, setFormData] = useState({
    kegiatan: "Rapat Pleno Kelulusan Siswa Kelas VI Tahun Ajaran 2025/2026",
    hari: "Rabu",
    tanggalKegiatan: new Date().toISOString().split("T")[0],
    waktu: "09.00 WIB s.d. Selesai",
    tempat: "Ruang Guru SDN 02 Cibadak",
    jumlahHadir: "15",
    hasil: "1. Seluruh siswa kelas VI yang berjumlah 40 orang dinyatakan LULUS 100%.\n2. Pembagian Surat Keterangan Lulus (SKL) akan dilaksanakan pada hari Senin, 25 Mei 2026.\n3. Acara perpisahan disepakati akan diadakan secara sederhana di lingkungan sekolah.",
    namaKetua: "Budi Santoso, S.Pd.",
    nipKetua: "19800101 200501 1 001",
    namaNotulis: "Siti Aminah, S.Pd.",
    nipNotulis: "19850202 201001 2 002",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // AI Drafter State
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) return toast.error("Ketikkan garis besar rapatnya dulu ya!");
    setIsGenerating(true);
    
    // Simulating AI generation delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate smart AI response based on keywords
    let generatedText = "";
    if (aiPrompt.toLowerCase().includes("pramuka") || aiPrompt.toLowerCase().includes("dana")) {
      generatedText = "1. Disepakati pengajuan dana kegiatan kemah Pramuka sebesar Rp 2.000.000.\n2. Kegiatan akan dilaksanakan pada tanggal 10-12 Juli 2026 di Bumi Perkemahan.\n3. Panitia pelaksana ditunjuk langsung oleh Kepala Sekolah dengan ketua panitia Bapak Budi Santoso.\n4. Proposal pengajuan dana akan diserahkan kepada Bendahara BOS paling lambat minggu depan.";
    } else {
      // Generic AI formalization
      const points = aiPrompt.split(/,|\n| dan /).filter(p => p.trim() !== "");
      generatedText = points.map((p, i) => `${i + 1}. Menyepakati ${p.trim().toLowerCase()} sesuai dengan musyawarah mufakat.`).join("\n");
      // Add a generic closing point
      generatedText += `\n${points.length + 1}. Seluruh hasil keputusan ini mengikat dan harus dilaksanakan oleh seluruh pihak yang berkepentingan.`;
    }

    setFormData(prev => ({ ...prev, hasil: generatedText }));
    setIsGenerating(false);
    setIsAiOpen(false);
    toast.success("Teks berhasil dirangkai oleh AI!");
    setAiPrompt("");
  };

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nama Kegiatan / Agenda</label>
        <Input name="kegiatan" value={formData.kegiatan} onChange={handleChange} />
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Waktu & Tempat Pelaksanaan</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Hari</label>
            <Input name="hari" value={formData.hari} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tanggal</label>
            <Input
              type="date"
              name="tanggalKegiatan"
              value={formData.tanggalKegiatan}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Waktu (Pukul)</label>
            <Input name="waktu" value={formData.waktu} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tempat</label>
            <Input name="tempat" value={formData.tempat} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Hasil & Keputusan</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Jumlah Peserta Hadir (Orang)</label>
          <Input name="jumlahHadir" value={formData.jumlahHadir} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Rincian Hasil Rapat / Keputusan</label>
            <Button 
              size="sm" 
              onClick={() => setIsAiOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20 text-xs h-8 px-3 rounded-lg"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> AI Drafter
            </Button>
          </div>
          <Textarea 
            name="hasil" 
            value={formData.hasil} 
            onChange={handleChange} 
            className="h-32 text-xs"
            placeholder="Ketik rincian hasil rapat di sini atau gunakan AI Drafter..."
          />
        </div>
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Penandatangan (Selain Kepsek)</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nama Pemimpin Rapat</label>
            <Input name="namaKetua" value={formData.namaKetua} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">NIP Pemimpin Rapat</label>
            <Input name="nipKetua" value={formData.nipKetua} onChange={handleChange} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nama Notulis</label>
            <Input name="namaNotulis" value={formData.namaNotulis} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">NIP Notulis</label>
            <Input name="nipNotulis" value={formData.nipNotulis} onChange={handleChange} />
          </div>
        </div>
      </div>

    </div>
  );

  const aiDialogNode = (
    <Dialog open={isAiOpen} onOpenChange={setIsAiOpen}>
      <DialogContent className="sm:max-w-lg bg-zinc-950 border-zinc-800 text-slate-100 p-0 overflow-hidden rounded-2xl">
        <div className="bg-gradient-to-r from-indigo-900 to-purple-900 p-6 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-10">
            <Bot className="w-32 h-32" />
          </div>
          <DialogHeader className="relative z-10">
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-white">
              <Sparkles className="w-5 h-5 text-indigo-300" /> AI Surat Drafter
            </DialogTitle>
            <DialogDescription className="text-indigo-200">
              Ceritakan garis besar hasil rapat dengan bahasa sehari-hari. AI akan menyusunnya menjadi bahasa instansi yang sangat formal dan baku.
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="p-6 space-y-4">
          <Textarea 
            placeholder="Contoh: Rapat tadi bahas dana pramuka kemah 2 juta, terus pelaksanaannya bulan depan, proposal nyusul."
            className="min-h-[120px] bg-zinc-900 border-zinc-800 text-slate-200 focus-visible:ring-indigo-500"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAiOpen(false)} className="text-zinc-400 hover:text-white">
              Batal
            </Button>
            <Button 
              onClick={handleGenerateAI} 
              disabled={isGenerating || !aiPrompt.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              {isGenerating ? "Merangkai Kata..." : "Generate Draft"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );

  const previewNode = (
    <div className="mt-8 px-8 font-serif text-[12pt] leading-relaxed text-black">
      {/* ── HEADER ───────────────────────────────────────────────────────────── */}
      <div className="text-center mb-10">
        <h3 className="font-bold underline text-xl uppercase tracking-wider">
          BERITA ACARA
        </h3>
        <p className="mt-1 font-bold uppercase">{formData.kegiatan}</p>
      </div>

      {/* ── ISI ────────────────────────────────────────────────────────── */}
      <p className="text-justify indent-8 mb-4">
        Pada hari ini <span className="font-bold">{formData.hari}</span> tanggal <span className="font-bold">{formatTanggalID(formData.tanggalKegiatan)}</span>, bertempat di <span className="font-bold">{formData.tempat}</span>, telah dilaksanakan <span className="font-bold">{formData.kegiatan}</span>.
      </p>

      <div className="ml-8 mb-4">
        <table className="w-full">
          <tbody>
            <tr>
              <td className="w-48 align-top py-1">Waktu Pelaksanaan</td>
              <td className="w-4 align-top py-1">:</td>
              <td className="py-1">{formData.waktu}</td>
            </tr>
            <tr>
              <td className="align-top py-1">Jumlah Peserta Hadir</td>
              <td className="align-top py-1">:</td>
              <td className="py-1">{formData.jumlahHadir} Orang <span className="italic text-sm">(Daftar Hadir Terlampir)</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-justify mb-2">
        Adapun hasil dan kesimpulan dari kegiatan tersebut adalah sebagai berikut:
      </p>

      <div className="ml-8 mb-8">
        <table className="w-full">
          <tbody>
            {formData.hasil.split("\n").map((baris, idx) => {
              // Jika user mengetik angka di depan (misal "1. xyz"), kita pisahkan agar rapi
              const isNumbered = /^\d+\./.test(baris.trim());
              if (isNumbered) {
                const parts = baris.trim().split(".");
                const num = parts[0];
                const text = parts.slice(1).join(".").trim();
                return (
                  <tr key={idx}>
                    <td className="w-8 align-top py-0.5">{num}.</td>
                    <td className="text-justify py-0.5">{text}</td>
                  </tr>
                );
              }
              // Jika tidak pakai angka, gunakan bullet point
              return (
                <tr key={idx}>
                  <td className="w-8 align-top py-0.5">•</td>
                  <td className="text-justify py-0.5">{baris}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-justify indent-8 mb-12">
        Demikian Berita Acara ini dibuat dengan sesungguhnya dan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.
      </p>

      {/* ── TTD KETUA & NOTULIS ────────────────────────────────────────────── */}
      <div className="flex justify-between items-start mb-8 text-center">
        <div className="w-64">
          <p className="mb-20">Pemimpin Rapat / Ketua,</p>
          <p className="font-bold underline">{formData.namaKetua}</p>
          <p>NIP. {formData.nipKetua || "-"}</p>
        </div>
        <div className="w-64">
          <p className="mb-20">Notulis,</p>
          <p className="font-bold underline">{formData.namaNotulis}</p>
          <p>NIP. {formData.nipNotulis || "-"}</p>
        </div>
      </div>

      {/* ── MENGETAHUI (KEPSEK) & QR CODE ───────────────────────────────── */}
      <div className="flex justify-between items-end mt-4 px-8 mb-8">
        <div className="w-24">
          <QrCodeTte qrData={`${APP_URL}/verify/BA-${new Date().getTime()}`} />
        </div>
        <div className="w-80 text-center flex flex-col items-center">
          <TtdStempel
            ttdUrl={ttdUrl}
            stempelUrl={stempelUrl}
            kota="Mengetahui"
            tanggal=""
            jabatan={`Kepala ${SEKOLAH.nama}`}
            namaKepsek={SEKOLAH.nama_kepsek}
            nipKepsek={SEKOLAH.nip_kepsek}
          />
        </div>
        <div className="w-24"></div> {/* Spacer to keep Kepsek centered */}
      </div>

    </div>
  );

  return (
    <>
      {aiDialogNode}
      {renderLayout(formNode, previewNode)}
    </>
  );
}
