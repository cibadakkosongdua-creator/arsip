import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel, QrCodeTte } from "@/components/shared/ttd-stempel";
import { SEKOLAH, APP_URL, formatTanggalID } from "@/lib/constants";
import { Textarea } from "@/components/ui/textarea";
import { useSupabaseTable } from "@/hooks/use-supabase-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

interface SuratTugasKolektifTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function SuratTugasKolektifTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: SuratTugasKolektifTemplateProps) {
  // Fetch data pegawai dari Supabase
  const { data: pegawaiData, isLoading } = useSupabaseTable("pegawai", {
    orderBy: "nama",
    orderAsc: true,
  });

  const [formData, setFormData] = useState({
    nomor: `090/005/SD-02/${new Date().getFullYear()}`,
    dasar: "Rapat Dewan Guru SDN 02 Cibadak tanggal 10 Mei 2026 tentang Persiapan Pelaksanaan Kegiatan.",
    kegiatan: "Panitia Pelaksanaan Ujian Sekolah (US) Tahun Ajaran 2025/2026",
    tempat: "SDN 02 Cibadak",
    waktu: "Senin s.d Sabtu, 15 - 20 Mei 2026",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  // State untuk menyimpan ID pegawai yang diceklis beserta jabatannya di kepanitiaan
  const [selectedPegawai, setSelectedPegawai] = useState<
    { id: string; peran: string }[]
  >([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const togglePegawai = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedPegawai((prev) => [...prev, { id, peran: "Anggota" }]);
    } else {
      setSelectedPegawai((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const updatePeran = (id: string, peranBaru: string) => {
    setSelectedPegawai((prev) =>
      prev.map((p) => (p.id === id ? { ...p, peran: peranBaru } : p)),
    );
  };

  // Memoize data pegawai yang terpilih agar render preview rapi
  const selectedData = useMemo(() => {
    return selectedPegawai
      .map((sp) => {

        const p = pegawaiData.find((peg: any) => peg.id === sp.id) as any;
        return p ? { ...p, peranKepanitiaan: sp.peran } : null;
      })
      .filter(Boolean);
  }, [selectedPegawai, pegawaiData]);

  const formNode = (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Nomor Surat Tugas</label>
          <Input name="nomor" value={formData.nomor} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Dasar Penugasan</label>
          <Textarea
            name="dasar"
            value={formData.dasar}
            onChange={handleChange}
            className="resize-none h-16"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Nama Kegiatan / Panitia</label>
          <Input
            name="kegiatan"
            value={formData.kegiatan}
            onChange={handleChange}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Tempat</label>
            <Input
              name="tempat"
              value={formData.tempat}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Waktu Pelaksanaan</label>
            <Input
              name="waktu"
              value={formData.waktu}
              onChange={handleChange}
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

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg bg-slate-50 dark:bg-zinc-900/50">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Daftar Pegawai Ditugaskan
          </h4>
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">
            {selectedPegawai.length} Terpilih
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">

            {pegawaiData.map((pegawai: any) => {
              const isSelected = selectedPegawai.some((p) => p.id === pegawai.id);
              const selectedItem = selectedPegawai.find((p) => p.id === pegawai.id);

              return (
                <div
                  key={pegawai.id}
                  className={`p-3 border rounded-lg transition-colors flex flex-col gap-3 ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                      : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`peg-${pegawai.id}`}
                      checked={isSelected}
                      onCheckedChange={(checked: boolean | string) =>
                        togglePegawai(pegawai.id, checked === true)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={`peg-${pegawai.id}`}
                        className="text-sm font-bold cursor-pointer select-none leading-none"
                      >
                        {pegawai.nama}
                      </label>
                      <p className="text-xs text-muted-foreground mt-1">
                        {pegawai.jabatan} • NIP: {pegawai.nip || "-"}
                      </p>
                    </div>
                  </div>
                  
                  {isSelected && (
                    <div className="ml-7 flex items-center gap-2">
                      <label className="text-xs font-medium w-16">Peran:</label>
                      <Input
                        className="h-7 text-xs bg-white dark:bg-zinc-950"
                        placeholder="Cth: Ketua / Sekretaris / Anggota"
                        value={selectedItem?.peran || ""}
                        onChange={(e) => updatePeran(pegawai.id, e.target.value)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const previewNode = (
    <div className="mt-8 px-8 font-serif text-[11pt] leading-relaxed text-black">
      {/* ── HEADER ───────────────────────────────────────────────────────────── */}
      <div className="text-center mb-6">
        <h3 className="font-bold underline text-lg uppercase tracking-wide">
          SURAT TUGAS KOLEKTIF
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI SURAT ────────────────────────────────────────────────────────── */}
      <div className="mb-4 flex items-start gap-4">
        <div className="w-24 font-bold">Dasar</div>
        <div>:</div>
        <div className="flex-1 text-justify">{formData.dasar}</div>
      </div>

      <div className="text-center font-bold mb-4 uppercase mt-6">
        MEMERINTAHKAN:
      </div>

      <div className="mb-4 flex items-start gap-4">
        <div className="w-24 font-bold">Kepada</div>
        <div>:</div>
        <div className="flex-1">
          <span className="italic">
            (Daftar nama dan susunan kepanitiaan terlampir di bawah ini)
          </span>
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
                <td className="text-justify font-bold">{formData.kegiatan}</td>
              </tr>
              <tr>
                <td className="w-6 align-top">2.</td>
                <td className="text-justify">
                  Waktu Pelaksanaan: {formData.waktu}
                </td>
              </tr>
              <tr>
                <td className="w-6 align-top">3.</td>
                <td className="text-justify">Tempat: {formData.tempat}</td>
              </tr>
              <tr>
                <td className="w-6 align-top">4.</td>
                <td className="text-justify">
                  Melaksanakan tugas ini dengan penuh tanggung jawab dan
                  melaporkan hasilnya kepada Kepala {SEKOLAH.nama}.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 mb-4 font-bold text-center">
        DAFTAR SUSUNAN PANITIA / PESERTA TUGAS
      </div>

      {/* ── TABEL DAFTAR GURU ────────────────────────────────────────────────── */}
      <table className="w-full border-collapse border border-black text-[10pt] mb-8">
        <thead>
          <tr className="bg-slate-100 print:bg-gray-200">
            <th className="border border-black px-2 py-1.5 w-10 text-center">No</th>
            <th className="border border-black px-2 py-1.5 text-left">Nama Lengkap & NIP</th>
            <th className="border border-black px-2 py-1.5 text-left w-40">Jabatan Dinas</th>
            <th className="border border-black px-2 py-1.5 text-center w-36">Tugas / Peran</th>
            <th className="border border-black px-2 py-1.5 text-center w-24">Ket (TTD)</th>
          </tr>
        </thead>
        <tbody>
          {selectedData.length === 0 ? (
            <tr>
              <td colSpan={5} className="border border-black px-2 py-4 text-center italic text-gray-500">
                Belum ada pegawai yang dipilih
              </td>
            </tr>
          ) : (
            selectedData.map((peg, idx) => (
              <tr key={peg.id}>
                <td className="border border-black px-2 py-1.5 text-center">{idx + 1}</td>
                <td className="border border-black px-2 py-1.5 font-semibold">
                  {peg.nama}
                  <div className="text-xs font-normal mt-0.5">NIP. {peg.nip || "-"}</div>
                </td>
                <td className="border border-black px-2 py-1.5">{peg.jabatan}</td>
                <td className="border border-black px-2 py-1.5 text-center font-bold">
                  {peg.peranKepanitiaan}
                </td>
                <td className="border border-black px-2 py-1.5 relative">
                  <span className="absolute top-1 left-1 text-[8px] text-gray-400">{idx + 1}.</span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ── TTD ────────────────────────────────────────────────────────────── */}
      <div className="mt-12 flex justify-between items-end">
        <div>
          <QrCodeTte
            qrData={`${APP_URL}/verify/${formData.nomor.replace(/\//g, "-")}`}
          />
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
