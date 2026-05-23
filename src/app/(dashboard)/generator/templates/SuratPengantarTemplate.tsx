import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { TtdStempel } from "@/components/shared/ttd-stempel";
import { SEKOLAH, formatTanggalID } from "@/lib/constants";
import { Textarea } from "@/components/ui/textarea";

interface SuratPengantarTemplateProps {
  renderLayout: (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => React.ReactNode;
  ttdUrl: string | null;
  stempelUrl: string | null;
}

export default function SuratPengantarTemplate({
  renderLayout,
  ttdUrl,
  stempelUrl,
}: SuratPengantarTemplateProps) {
  const [formData, setFormData] = useState({
    nomor: `421.2/007/SD-02/${new Date().getFullYear()}`,
    kepada: "Kepala Dinas Pendidikan Kabupaten Sukabumi",
    up: "Bidang Pembinaan SD",
    diTempat: "Sukabumi",
    dokumen: "1. Laporan Pertanggungjawaban (LPJ) Dana BOS Tahap I Tahun 2026\n2. Berkas Usulan Pencairan TPG Semester Genap\n3. Laporan Mutasi Siswa Bulan Mei 2026",
    jumlah: "1 (Satu) Bendel\n1 (Satu) Berkas\n1 (Satu) Lembar",
    keterangan: "Dikirim dengan hormat untuk dipergunakan sebagaimana mestinya.\nDikirim dengan hormat untuk diverifikasi.\nUntuk diketahui dan dicatat.",
    tanggalSurat: new Date().toISOString().split("T")[0],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const parsedItems = useMemo(() => {
    const docs = formData.dokumen.split("\n");
    const jmls = formData.jumlah.split("\n");
    const kets = formData.keterangan.split("\n");
    
    // Use the maximum length among the three textareas
    const len = Math.max(docs.length, jmls.length, kets.length);
    
    return Array.from({ length: len }).map((_, i) => ({
      no: i + 1,
      jenis: docs[i] || "",
      banyaknya: jmls[i] || "",
      keterangan: kets[i] || "",
    }));
  }, [formData.dokumen, formData.jumlah, formData.keterangan]);

  const formNode = (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nomor Surat Pengantar</label>
        <Input name="nomor" value={formData.nomor} onChange={handleChange} />
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Tujuan Pengiriman</h4>
        <div className="space-y-2">
          <label className="text-sm font-medium">Yth. (Nama Jabatan / Instansi)</label>
          <Input name="kepada" value={formData.kepada} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">U.p. (Unit Pelaksana / Bidang)</label>
          <Input name="up" value={formData.up} onChange={handleChange} placeholder="Kosongkan jika tidak ada" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Di (Lokasi)</label>
          <Input name="diTempat" value={formData.diTempat} onChange={handleChange} />
        </div>
      </div>

      <div className="p-4 border border-slate-200 dark:border-zinc-800 rounded-lg space-y-4 bg-slate-50/50 dark:bg-zinc-900/50">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Daftar Dokumen (Tabel)</h4>
        <p className="text-xs text-muted-foreground mb-2">Gunakan tombol &quot;Enter&quot; untuk menambah baris baru. Pastikan urutan baris sama antar ketiga kolom.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Jenis Barang / Dokumen</label>
            <Textarea name="dokumen" value={formData.dokumen} onChange={handleChange} className="h-32 text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Banyaknya</label>
            <Textarea name="jumlah" value={formData.jumlah} onChange={handleChange} className="h-32 text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Keterangan</label>
            <Textarea name="keterangan" value={formData.keterangan} onChange={handleChange} className="h-32 text-xs" />
          </div>
        </div>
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
      <div className="flex justify-between items-start mb-12">
        <div className="w-1/2">
          {/* Alamat Pengirim bisa dikosongkan jika pakai KOP, tapi di Surat Pengantar biasanya dikasih tanggal di kanan */}
        </div>
        <div className="text-left w-64">
          <p>{SEKOLAH.kota.replace("Kab. ", "").replace("Kota ", "")}, {formatTanggalID(formData.tanggalSurat)}</p>
          <br />
          <p>Kepada Yth.</p>
          <p className="font-bold">{formData.kepada}</p>
          {formData.up && <p>U.p. {formData.up}</p>}
          <p>di</p>
          <p className="indent-8 font-bold">{formData.diTempat}</p>
        </div>
      </div>

      <div className="text-center mb-8">
        <h3 className="font-bold underline text-lg uppercase tracking-wider">
          SURAT PENGANTAR
        </h3>
        <p className="mt-1">Nomor: {formData.nomor}</p>
      </div>

      {/* ── ISI TABEL PENGANTAR ──────────────────────────────────────────────── */}
      <table className="w-full border-collapse border border-black mb-16 text-[11pt]">
        <thead>
          <tr className="bg-slate-100 print:bg-gray-200">
            <th className="border border-black px-2 py-2 w-12 text-center">No</th>
            <th className="border border-black px-2 py-2 text-center">Jenis Surat / Dokumen yang Dikirim</th>
            <th className="border border-black px-2 py-2 w-32 text-center">Banyaknya</th>
            <th className="border border-black px-2 py-2 w-48 text-center">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {parsedItems.map((item, idx) => (
            <tr key={idx}>
              <td className="border border-black px-2 py-3 text-center align-top">{item.no}</td>
              <td className="border border-black px-2 py-3 align-top whitespace-pre-wrap">{item.jenis}</td>
              <td className="border border-black px-2 py-3 text-center align-top whitespace-pre-wrap">{item.banyaknya}</td>
              <td className="border border-black px-2 py-3 text-center align-top whitespace-pre-wrap">{item.keterangan}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ── TTD PENGIRIM & PENERIMA ──────────────────────────────────────────── */}
      <div className="flex justify-between items-start mt-8">
        {/* Kiri: Penerima */}
        <div className="w-64 text-center">
          <p className="mb-24">Yang Menerima,</p>
          <p className="font-bold underline uppercase">( ....................................... )</p>
          <p className="mt-1">NIP. ...................................</p>
        </div>

        {/* Kanan: Pengirim */}
        <div>
          <TtdStempel
            ttdUrl={ttdUrl}
            stempelUrl={stempelUrl}
            tanggal=""
            namaKepsek={SEKOLAH.nama_kepsek}
            nipKepsek={SEKOLAH.nip_kepsek}
          />
        </div>
      </div>
    </div>
  );

  return renderLayout(formNode, previewNode);
}
