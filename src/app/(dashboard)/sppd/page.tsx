"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Plane,
  Plus,
  FileDown,
  FileText,
  Receipt,
  MapPin,
  CalendarDays,
  Printer,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { usePrint, getPrintCSS } from "@/hooks/use-print";
import { useSearch } from "@/hooks/use-search";
import { cn } from "@/lib/utils";
import { SEKOLAH } from "@/lib/constants";
import { db } from "@/lib/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

type SppdItem = {
  _dbId: string;
  id: string;
  nama: string;
  jabatan: string;
  tujuan: string;
  keperluan: string;
  tanggal: string;
  nominal: number;
  status: "Cair" | "Menunggu" | "Draf";
};

type PegawaiOption = {
  id: string;
  nama: string;
  jabatan: string;
  nip: string | null;
};

const mapSppdRow = (row: Record<string, unknown>): SppdItem => ({
  _dbId: row.id as string,
  id: (row.kode_sppd as string) ?? `SPD-${String(row.id).slice(0, 6)}`,
  nama: row.pegawai_nama as string,
  jabatan: (row.pegawai_jabatan as string) ?? "-",
  tujuan: row.tujuan as string,
  keperluan: (row.keperluan as string) ?? "-",
  tanggal: new Date(row.tanggal_berangkat as string).toLocaleDateString(
    "id-ID",
    { day: "numeric", month: "long", year: "numeric" },
  ),
  nominal: (row.nominal_uang_harian as number) ?? 0,
  status: row.status as "Cair" | "Menunggu" | "Draf",
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatNominal = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const formatTanggal = (dateStr: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(dateStr));

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SppdPage() {
  const { handlePrint, printClass } = usePrint();

  // Data from Supabase
  const [sppdData, setSppdData] = useState<SppdItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pegawaiList, setPegawaiList] = useState<PegawaiOption[]>([]);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const [sppdRes, pegawaiRes] = await Promise.all([
        db()
          .from("sppd")
          .select("*")
          .order("tanggal_berangkat", { ascending: false }),
        db()
          .from("pegawai")
          .select("id, nama, jabatan, nip")
          .eq("is_active", true)
          .order("nama"),
      ]);
      if (sppdRes.error)
        toast.error("Gagal memuat SPPD: " + sppdRes.error.message);
      else setSppdData((sppdRes.data ?? []).map(mapSppdRow));
      if (!pegawaiRes.error && pegawaiRes.data)
        setPegawaiList(pegawaiRes.data as PegawaiOption[]);
      setIsLoading(false);
    })();
  }, []);

  const { searchTerm, setSearchTerm, filtered, noResults } = useSearch(
    sppdData as unknown as { [key: string]: unknown }[],
    ["id", "nama", "keperluan", "tujuan", "status"] as string[],
  );
  const displayData = filtered as unknown as SppdItem[];

  // Print state: which SPPD + which document type
  const [activeSppd, setActiveSppd] = useState<SppdItem | null>(null);
  const [printDocType, setPrintDocType] = useState<
    "surat-tugas" | "lembar-sppd" | "kwitansi" | null
  >(null);
  const [pendingPrint, setPendingPrint] = useState(false);

  // Create SPPD dialog
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formPegawai, setFormPegawai] = useState("");
  const [formTujuan, setFormTujuan] = useState("");
  const [formKeperluan, setFormKeperluan] = useState("");
  const [formTanggal, setFormTanggal] = useState("");
  const [formNominal, setFormNominal] = useState("");

  // Computed stats
  const stats = {
    total: sppdData.length,
    cair: sppdData.filter((s) => s.status === "Cair").length,
    menunggu: sppdData.filter((s) => s.status === "Menunggu").length,
  };

  // Trigger print after state has fully settled (avoids race condition)
  useEffect(() => {
    if (pendingPrint && activeSppd && printDocType) {
      const timer = setTimeout(() => {
        handlePrint();
        setPendingPrint(false);
      }, 150);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrint, activeSppd, printDocType]);

  const handlePrintDoc = (
    item: SppdItem,
    docType: "surat-tugas" | "lembar-sppd" | "kwitansi",
  ) => {
    setActiveSppd(item);
    setPrintDocType(docType);
    setPendingPrint(true);
    toast.info("Mempersiapkan dokumen...");
  };

  const resetForm = () => {
    setFormPegawai("");
    setFormTujuan("");
    setFormKeperluan("");
    setFormTanggal("");
    setFormNominal("");
  };

  const handleCreateSppd = async () => {
    if (!formPegawai || !formTujuan || !formKeperluan || !formTanggal) {
      toast.error("Harap lengkapi semua field yang diperlukan.");
      return;
    }
    const selectedPegawai = pegawaiList.find((p) => p.id === formPegawai);
    const { data: row, error } = await db()
      .from("sppd")
      .insert({
        pegawai_id: formPegawai,
        pegawai_nama: selectedPegawai?.nama ?? formPegawai,
        pegawai_jabatan: selectedPegawai?.jabatan ?? "-",
        pegawai_nip: selectedPegawai?.nip ?? null,
        tujuan: formTujuan.trim(),
        keperluan: formKeperluan.trim(),
        tanggal_berangkat: formTanggal,
        nominal_uang_harian: Number(formNominal) || 0,
        nominal_transport: 0,
        beban_anggaran: "Dana BOS Reguler",
        status: "Draf",
      })
      .select()
      .single();
    if (error) {
      toast.error("Gagal membuat SPPD: " + error.message);
      return;
    }
    setSppdData((prev) => [mapSppdRow(row), ...prev]);
    setIsCreateOpen(false);
    resetForm();
    toast.success("SPPD berhasil dibuat!", {
      description: `${selectedPegawai?.nama ?? formPegawai} → ${formTujuan}`,
    });
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* Print CSS */}
      <style
        dangerouslySetInnerHTML={{ __html: getPrintCSS("sppd-print-area") }}
      />

      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <PageHeader
        title="Perjalanan Dinas (SPPD)"
        description="Otomatisasi Surat Tugas, Lembar SPPD, dan Kwitansi BOS."
        icon={<Plane className="h-6 w-6" />}
        iconBg="bg-indigo-500/10"
        iconColor="text-indigo-600"
        actions={
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={
                <Button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-4 shadow-sm shadow-indigo-500/20 gap-2" />
              }
            >
              <Plus className="h-4 w-4" />
              Buat SPPD Baru
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl">Buat SPPD Baru</DialogTitle>
                <DialogDescription>
                  Isi data perjalanan dinas. Dokumen (Surat Tugas, Lembar SPPD,
                  Kwitansi) akan otomatis disiapkan.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                {/* Pegawai select */}
                <div className="grid gap-1.5">
                  <Label htmlFor="sppd-pegawai">Pegawai yang Bertugas</Label>
                  <select
                    id="sppd-pegawai"
                    value={formPegawai}
                    onChange={(e) => setFormPegawai(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    <option value="">Pilih pegawai...</option>
                    {pegawaiList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nama} — {p.jabatan}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tujuan */}
                <div className="grid gap-1.5">
                  <Label htmlFor="sppd-tujuan">Tempat Tujuan</Label>
                  <Input
                    id="sppd-tujuan"
                    placeholder="Contoh: Kantor Dinas Pendidikan Kota"
                    value={formTujuan}
                    onChange={(e) => setFormTujuan(e.target.value)}
                    className="rounded-xl h-10"
                  />
                </div>

                {/* Keperluan */}
                <div className="grid gap-1.5">
                  <Label htmlFor="sppd-keperluan">Keperluan / Maksud</Label>
                  <Input
                    id="sppd-keperluan"
                    placeholder="Contoh: Rakor BOS Tahap II"
                    value={formKeperluan}
                    onChange={(e) => setFormKeperluan(e.target.value)}
                    className="rounded-xl h-10"
                  />
                </div>

                {/* Tanggal + Nominal */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="sppd-tanggal">Tanggal Pelaksanaan</Label>
                    <Input
                      id="sppd-tanggal"
                      type="date"
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      className="rounded-xl h-10"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="sppd-nominal">Nominal (Rp)</Label>
                    <Input
                      id="sppd-nominal"
                      type="number"
                      placeholder="150000"
                      value={formNominal}
                      onChange={(e) => setFormNominal(e.target.value)}
                      className="rounded-xl h-10 font-mono"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter className="-mx-4 -mb-4 rounded-b-2xl">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl"
                >
                  Batal
                </Button>
                <Button
                  className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl"
                  onClick={handleCreateSppd}
                >
                  Simpan SPPD
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* ── Search + Filter ───────────────────────────────────────────────── */}
      <SearchFilterBar
        placeholder="Cari nama pegawai, tujuan, atau keperluan..."
        value={searchTerm}
        onChange={setSearchTerm}
        accentColor="focus-visible:ring-indigo-500"
        rightSlot={
          <>
            <Button
              variant="outline"
              className="h-11 rounded-xl border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 gap-2 shrink-0"
            >
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <span className="text-sm">Filter Bulan</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-950 gap-2 shrink-0"
            >
              <FileDown className="h-4 w-4" />
              <span className="text-sm">Rekap SPJ</span>
            </Button>
          </>
        }
      />

      {/* ── Stats Pills ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="flex flex-wrap gap-2 items-center"
      >
        {[
          {
            label: "Total SPPD",
            value: stats.total,
            color:
              "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-slate-200",
          },
          {
            label: "Cair",
            value: stats.cair,
            color:
              "bg-emerald-50 text-emerald-700 border border-emerald-200/70 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/40",
          },
          {
            label: "Menunggu",
            value: stats.menunggu,
            color:
              "bg-amber-50 text-amber-700 border border-amber-200/70 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/40",
          },
        ].map(({ label, value, color }) => (
          <motion.div
            key={label}
            whileHover={{ scale: 1.03 }}
            className={cn(
              "flex items-center gap-2.5 rounded-full px-4 py-1.5 cursor-default select-none",
              color,
            )}
          >
            <span className="text-xs font-medium opacity-70">{label}</span>
            <span className="text-base font-bold leading-none">{value}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Table ─────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
      >
        <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl overflow-hidden">
          <CardContent className="p-0">
            {/* Scrollable wrapper for mobile */}
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                {noResults ? (
                  <EmptyState
                    icon={<Plane className="h-10 w-10" />}
                    title="Tidak Ada Hasil"
                    description="Tidak ada data SPPD yang sesuai dengan pencarian."
                    action={
                      <Button
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => setSearchTerm("")}
                      >
                        Reset Pencarian
                      </Button>
                    }
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/80 dark:bg-zinc-950/60 border-slate-100 dark:border-zinc-800/60 hover:bg-slate-50/80">
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400 pl-6 w-28">
                          ID
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400">
                          Pegawai
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400">
                          Tujuan &amp; Keperluan
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-36">
                          Tanggal
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-36">
                          Nominal
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-28">
                          Status
                        </TableHead>
                        <TableHead className="font-semibold text-slate-500 dark:text-slate-400 text-right pr-6 w-36">
                          Cetak
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayData.map((item, index) => (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: index * 0.05 }}
                          className="border-slate-100 dark:border-zinc-800/50 hover:bg-slate-50/60 dark:hover:bg-zinc-800/40 transition-colors group"
                        >
                          {/* ID */}
                          <TableCell className="pl-6">
                            <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                              {item.id}
                            </span>
                          </TableCell>

                          {/* Pegawai */}
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 leading-tight">
                                {item.nama}
                              </span>
                              <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                {item.jabatan}
                              </span>
                            </div>
                          </TableCell>

                          {/* Tujuan & Keperluan */}
                          <TableCell>
                            <div className="flex flex-col max-w-[240px]">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="h-3 w-3 text-indigo-400 shrink-0" />
                                <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                                  {item.tujuan}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1 pl-4">
                                {item.keperluan}
                              </span>
                            </div>
                          </TableCell>

                          {/* Tanggal */}
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                              <CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              {item.tanggal}
                            </div>
                          </TableCell>

                          {/* Nominal */}
                          <TableCell>
                            <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                              {formatNominal(item.nominal)}
                            </span>
                          </TableCell>

                          {/* Status */}
                          <TableCell>
                            <StatusBadge status={item.status} />
                          </TableCell>

                          {/* Cetak Paket */}
                          <TableCell className="text-right pr-5">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-lg border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 gap-1.5 font-medium opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                  />
                                }
                              >
                                <Printer className="h-3.5 w-3.5" />
                                Cetak Paket
                                <ChevronDown className="h-3 w-3 opacity-60" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="rounded-xl w-52"
                              >
                                <DropdownMenuGroup>
                                  <DropdownMenuLabel className="text-xs">
                                    Pilih Dokumen
                                  </DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2.5"
                                    onClick={() =>
                                      handlePrintDoc(item, "surat-tugas")
                                    }
                                  >
                                    <FileText className="h-4 w-4 text-indigo-500" />
                                    <span>1. Surat Tugas</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2.5"
                                    onClick={() =>
                                      handlePrintDoc(item, "lembar-sppd")
                                    }
                                  >
                                    <MapPin className="h-4 w-4 text-indigo-500" />
                                    <span>2. Lembar SPPD (Bolak-Balik)</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2.5"
                                    onClick={() =>
                                      handlePrintDoc(item, "kwitansi")
                                    }
                                  >
                                    <Receipt className="h-4 w-4 text-indigo-500" />
                                    <span>3. Kwitansi BOS</span>
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>

            {/* Table footer */}
            {!noResults && (
              <div className="px-6 py-3 border-t border-slate-100 dark:border-zinc-800/50 bg-slate-50/50 dark:bg-zinc-950/30">
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Menampilkan{" "}
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {displayData.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {sppdData.length}
                  </span>{" "}
                  data perjalanan dinas
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Print Area ────────────────────────────────────────────────────── */}
      <div id="sppd-print-area" className={printClass}>
        {activeSppd && printDocType === "surat-tugas" && (
          <SuratTugasDocument sppd={activeSppd} />
        )}
        {activeSppd && printDocType === "lembar-sppd" && (
          <LembarSppdDocument sppd={activeSppd} />
        )}
        {activeSppd && printDocType === "kwitansi" && (
          <KwitansiDocument sppd={activeSppd} />
        )}
      </div>
    </div>
  );
}

// ─── Print Sub-Components ─────────────────────────────────────────────────────

function PrintLetterhead() {
  return (
    <div className="text-center mb-6 pb-4 border-b-4 border-double border-black">
      <p className="text-sm font-semibold uppercase">
        Pemerintah Kabupaten Sukabumi
      </p>
      <p className="text-sm font-semibold uppercase">Dinas Pendidikan</p>
      <h2 className="text-2xl font-extrabold uppercase tracking-wide">
        {SEKOLAH.nama}
      </h2>
      <p className="text-xs mt-1">
        {SEKOLAH.alamat} &nbsp;|&nbsp; Telp. {SEKOLAH.telepon} &nbsp;|&nbsp;
        NPSN: {SEKOLAH.npsn}
      </p>
    </div>
  );
}

function SuratTugasDocument({ sppd }: { sppd: SppdItem }) {
  return (
    <div className="text-sm font-serif">
      <PrintLetterhead />
      <div className="text-center mb-8">
        <h3 className="text-lg font-bold uppercase underline tracking-widest">
          SURAT TUGAS
        </h3>
        <p className="text-sm mt-1">
          Nomor: 800/ST-{sppd.id.replace("SPD-", "")}/{SEKOLAH.kode_surat}/
          {new Date().getFullYear()}
        </p>
      </div>
      <p className="mb-4 text-justify">
        Yang bertanda tangan di bawah ini,{" "}
        <strong>Kepala SD Negeri 02 Cibadak</strong>, dengan ini menugaskan
        pegawai yang namanya tersebut di bawah ini untuk melaksanakan perjalanan
        dinas sebagaimana dimaksud dalam surat ini.
      </p>
      <table className="w-full text-left mb-6">
        <tbody>
          {[
            ["Nama Pegawai", sppd.nama],
            ["Jabatan / NIP", sppd.jabatan],
            ["Keperluan", sppd.keperluan],
            ["Tempat Tujuan", sppd.tujuan],
            ["Tanggal", sppd.tanggal],
            ["Beban Anggaran", `Dana BOS Reguler Tahap I TA. ${new Date().getFullYear()}`],
          ].map(([label, value]) => (
            <tr key={label}>
              <td className="py-1 w-48 align-top">{label}</td>
              <td className="py-1 w-4 align-top">:</td>
              <td className="py-1 font-semibold align-top">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mb-8 text-justify">
        Demikian surat tugas ini dibuat untuk dapat dilaksanakan dengan
        sebaik-baiknya dan penuh rasa tanggung jawab.
      </p>
      <div className="flex justify-end">
        <div className="text-center w-72">
          <p>Cibadak, {sppd.tanggal}</p>
          <p className="font-bold">Kepala Sekolah,</p>
          <div className="h-20" />
          <p className="font-bold underline">{SEKOLAH.nama_kepsek}</p>
          <p>NIP. {SEKOLAH.nip_kepsek}</p>
        </div>
      </div>
    </div>
  );
}

function LembarSppdDocument({ sppd }: { sppd: SppdItem }) {
  return (
    <div className="text-sm font-serif">
      <PrintLetterhead />
      <div className="text-center mb-6">
        <h3 className="text-lg font-bold uppercase underline tracking-widest">
          SURAT PERINTAH PERJALANAN DINAS (SPPD)
        </h3>
        <p className="text-sm mt-1">
          Nomor: 090/{sppd.id.replace("SPD-", "")}/{SEKOLAH.kode_surat}/
          {new Date().getFullYear()}
        </p>
      </div>
      <table className="w-full border-collapse border border-black mb-8">
        <tbody>
          {[
            [
              "1",
              "Pejabat berwenang yang memberi perintah",
              "Kepala SD Negeri 02 Cibadak",
            ],
            ["2", "Nama pegawai yang diperintah", sppd.nama],
            ["3", "Jabatan", sppd.jabatan],
            ["4", "Maksud perjalanan dinas", sppd.keperluan],
            ["5", "Tempat tujuan", sppd.tujuan],
            [
              "6",
              "Lama perjalanan / Tanggal",
              `1 (Satu) Hari / ${sppd.tanggal}`,
            ],
            [
              "7",
              "Beban anggaran (Mata anggaran)",
              `Dana BOS Reguler Tahap I TA. ${new Date().getFullYear()}`,
            ],
            ["8", "Keterangan lain-lain", "–"],
          ].map(([no, label, value]) => (
            <tr key={no}>
              <td className="border border-black px-3 py-1.5 w-8 text-center align-top">
                {no}
              </td>
              <td className="border border-black px-3 py-1.5 w-64 align-top">
                {label}
              </td>
              <td className="border border-black px-3 py-1.5 font-semibold align-top">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mb-16">
        <div className="text-center w-72">
          <p>Dikeluarkan di: Cibadak</p>
          <p>Pada Tanggal: {sppd.tanggal}</p>
          <p className="font-bold mt-1">Kepala Sekolah,</p>
          <div className="h-20" />
          <p className="font-bold underline">{SEKOLAH.nama_kepsek}</p>
          <p>NIP. {SEKOLAH.nip_kepsek}</p>
        </div>
      </div>

      {/* Halaman belakang — Catatan Perjalanan */}
      <div className="border-t-2 border-dashed border-black pt-6 mt-4">
        <h4 className="font-bold text-center underline mb-4 uppercase">
          Catatan Perjalanan Dinas
        </h4>
        <table className="w-full border-collapse border border-black text-xs">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black p-2 w-8">No</th>
              <th className="border border-black p-2">Keterangan</th>
              <th className="border border-black p-2 w-36">Tanggal</th>
              <th className="border border-black p-2 w-40">
                Tanda Tangan / Cap
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              "Berangkat dari",
              "Tiba di tempat tujuan",
              "Meninggalkan tempat tujuan",
              "Tiba kembali",
            ].map((ket, i) => (
              <tr key={i}>
                <td className="border border-black p-2 text-center">{i + 1}</td>
                <td className="border border-black p-2">{ket}</td>
                <td className="border border-black p-2 h-10" />
                <td className="border border-black p-2" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KwitansiDocument({ sppd }: { sppd: SppdItem }) {
  return (
    <div className="text-sm font-serif">
      <PrintLetterhead />
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold uppercase underline tracking-widest">
          KWITANSI
        </h3>
        <p className="text-xs mt-1">Bukti Pembayaran Dana BOS</p>
      </div>
      <div className="border border-black p-5 mb-8">
        <table className="w-full">
          <tbody>
            {[
              [
                "Sudah terima dari",
                "Kepala SD Negeri 02 Cibadak / Bendahara BOS",
              ],
              ["Nomor bukti", sppd.id],
              ["Uang sebesar", formatNominal(sppd.nominal)],
              [
                "Untuk pembayaran",
                `Biaya Transportasi & Uang Harian Perjalanan Dinas — ${sppd.keperluan}`,
              ],
            ].map(([label, value]) => (
              <tr key={label} className="align-top">
                <td className="py-1.5 w-48 font-semibold">{label}</td>
                <td className="py-1.5 w-4">:</td>
                <td
                  className={`py-1.5 ${label === "Uang sebesar" ? "font-extrabold text-base" : ""}`}
                >
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-end justify-between mt-8">
        <div className="border-4 border-black p-4 text-center">
          <p className="text-xs mb-1">Jumlah</p>
          <p className="text-2xl font-extrabold">
            {formatNominal(sppd.nominal)}
          </p>
        </div>
        <div className="text-center w-72">
          <p>Cibadak, {sppd.tanggal}</p>
          <p className="font-bold">Yang Menerima,</p>
          <div className="h-20" />
          <p className="font-bold underline">{sppd.nama}</p>
          <p className="text-xs">{sppd.jabatan}</p>
        </div>
      </div>
      <div className="mt-8 pt-4 border-t border-dashed border-gray-400 text-xs text-center text-gray-500">
        Dokumen ini dicetak melalui Arsip Enterprise — SD Negeri 02 Cibadak
        &nbsp;|&nbsp; {new Date().getFullYear()}
      </div>
    </div>
  );
}
