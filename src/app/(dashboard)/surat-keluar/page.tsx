"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Send,
  Plus,
  Filter,
  MoreHorizontal,
  Eye,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  FileText,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";

import { useSearch } from "@/hooks/use-search";
import { makeLocalId, SEKOLAH } from "@/lib/constants";
import { db } from "@/lib/supabase";

// ─── Types ─────────────────────────────────────────────────────────────────────

type SuratKeluarItem = {
  _dbId: string;
  id: string;
  nomor: string;
  perihal: string;
  tujuan: string;
  tanggal: string;
  status: string;
};

const mapRow = (row: Record<string, unknown>): SuratKeluarItem => ({
  _dbId: row.id as string,
  id: (row.kode_agenda as string) ?? makeLocalId("SKL"),
  nomor: row.nomor_surat as string,
  perihal: row.perihal as string,
  tujuan: row.tujuan as string,
  tanggal: (row.tanggal_surat as string) || new Date().toISOString().slice(0, 10),
  status: row.status as string,
});

type KodeSuggestion = {
  kode: string;
  keterangan: string;
} | null;

type FormState = {
  tujuan: string;
  perihal: string;
  nomorPrefix: string;
  nomorSuffix: string;
};

// Data dari Supabase — diinisialisasi di komponen

// ─── Constants ─────────────────────────────────────────────────────────────────

const getInitialForm = (): FormState => ({
  tujuan: "",
  perihal: "",
  nomorPrefix: "",
  nomorSuffix: `001/${SEKOLAH.kode_surat}/${new Date().getFullYear()}`,
});

// ─── Helpers ───────────────────────────────────────────────────────────────────

const formatTanggal = (dateStr: string) => {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(dateStr));
};

/**
 * Smart kode detection:
 * - "undangan/rapat"     → "005"
 * - "guru/pegawai/sk"    → "800"
 * - "bos/dana/spj"       → "900"
 * - "siswa/mutasi/aktif" → "421.2"
 */
const detectKode = (perihal: string): KodeSuggestion => {
  const lower = perihal.toLowerCase().trim();
  if (!lower) return null;
  if (lower.includes("undangan") || lower.includes("rapat")) {
    return { kode: "005", keterangan: "Surat Undangan / Rapat" };
  }
  if (
    lower.includes("guru") ||
    lower.includes("pegawai") ||
    lower.includes(" sk ") ||
    lower.startsWith("sk ")
  ) {
    return { kode: "800", keterangan: "Kepegawaian" };
  }
  if (
    lower.includes("bos") ||
    lower.includes("dana") ||
    lower.includes("spj") ||
    lower.includes("keuangan")
  ) {
    return { kode: "900", keterangan: "Keuangan / BOS" };
  }
  if (
    lower.includes("siswa") ||
    lower.includes("mutasi") ||
    lower.includes("aktif") ||
    lower.includes("pindah")
  ) {
    return { kode: "421.2", keterangan: "Pendidikan Dasar (SD)" };
  }
  return null;
};

// ─── Page Component ─────────────────────────────────────────────────────────────

export default function SuratKeluarPage() {
  // ── Core state + Supabase fetch ──
  const [data, setData] = useState<SuratKeluarItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);

    const { data: rows, error } = await db()
      .from("surat_keluar")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Gagal memuat data: " + error.message);
    else setData((rows ?? []).map(mapRow));
    setIsLoading(false);
  }
  const [editItem, setEditItem] = useState<SuratKeluarItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SuratKeluarItem | null>(
    null,
  );
  const [viewItem, setViewItem] = useState<SuratKeluarItem | null>(null);

  // ── Search ──
  const { searchTerm, setSearchTerm, filtered, noResults, isEmpty } = useSearch(
    data,
    ["nomor", "perihal", "tujuan"],
  );
  const filteredData = filtered;

  // ── Form state ──
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(getInitialForm());
  const [suggestion, setSuggestion] = useState<KodeSuggestion>(null);

  // ── Computed ──
  const currentMonth = new Date().toISOString().slice(0, 7);
  const showEmpty = isEmpty || noResults;

  // ── Handlers ──
  const resetForm = () => {
    setForm(getInitialForm());
    setSuggestion(null);
    setEditItem(null);
  };

  const handlePerihalChange = (value: string) => {
    setForm((prev) => ({ ...prev, perihal: value }));
    setSuggestion(detectKode(value));
  };

  const handleApplyKode = () => {
    if (suggestion) {
      setForm((prev) => ({ ...prev, nomorPrefix: suggestion.kode }));
      toast.info(`Kode "${suggestion.kode}" diterapkan ke nomor surat.`);
    }
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEdit = (item: SuratKeluarItem) => {
    setEditItem(item);
    const slashIdx = item.nomor.indexOf("/");
    const prefix = slashIdx !== -1 ? item.nomor.slice(0, slashIdx) : "";
    const suffix =
      slashIdx !== -1 ? item.nomor.slice(slashIdx + 1) : item.nomor;
    setForm({
      tujuan: item.tujuan,
      perihal: item.perihal,
      nomorPrefix: prefix,
      nomorSuffix: suffix,
    });
    setSuggestion(detectKode(item.perihal));
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.tujuan.trim() || !form.perihal.trim()) {
      toast.error("Harap lengkapi tujuan dan perihal surat.");
      return;
    }
    const prefix = form.nomorPrefix.trim();
    const suffix = form.nomorSuffix.trim().replace(/^\//, "");
    const fullNomor = prefix ? `${prefix}/${suffix}` : suffix;

    if (editItem) {
      const { data: row, error } = await db()
        .from("surat_keluar")
        .update({
          nomor_surat: fullNomor,
          perihal: form.perihal.trim(),
          tujuan: form.tujuan.trim(),
        })
        .eq("id", editItem._dbId)
        .select()
        .single();
      if (error) {
        toast.error("Gagal memperbarui: " + error.message);
        return;
      }
      setData((prev) =>
        prev.map((i) => (i._dbId === editItem._dbId ? mapRow(row) : i)),
      );
      toast.success("Surat berhasil diperbarui!", { description: fullNomor });
    } else {
      const { data: row, error } = await db()
        .from("surat_keluar")
        .insert({
          nomor_surat: fullNomor,
          perihal: form.perihal.trim(),
          tujuan: form.tujuan.trim(),
          tanggal_surat: new Date().toISOString().slice(0, 10),
          status: "Menunggu TTD Kepala Sekolah",
          kode_klasifikasi: prefix || "005",
          kode_agenda: makeLocalId("SKL"),
        })
        .select()
        .single();
      if (error) {
        toast.error("Gagal membuat surat: " + error.message);
        return;
      }
      setData((prev) => [mapRow(row), ...prev]);
      toast.success("Surat keluar berhasil dibuat!", {
        description: `${fullNomor} kepada ${form.tujuan}`,
      });
    }
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const { error } = await db()
      .from("surat_keluar")
      .delete()
      .eq("id", deleteTarget._dbId);
    if (error) {
      toast.error("Gagal menghapus: " + error.message);
      return;
    }
    setData((prev) => prev.filter((i) => i._dbId !== deleteTarget._dbId));
    toast.success(`Surat "${deleteTarget.nomor}" berhasil dihapus.`);
    setDeleteTarget(null);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* ─── Page Header ─── */}
      <PageHeader
        title="Surat Keluar"
        description="Monitor pengiriman dan penomoran surat ke pihak luar"
        icon={<Send className="h-6 w-6" />}
        iconBg="bg-amber-500/10"
        iconColor="text-amber-600"
        actions={
          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              if (!open) handleDialogClose();
              else setIsDialogOpen(true);
            }}
          >
            <DialogTrigger
              render={
                <Button
                  onClick={handleOpenCreate}
                  className="rounded-xl gap-2 bg-amber-600 hover:bg-amber-500 text-white shadow-sm shadow-amber-500/25"
                />
              }
            >
              <Plus className="h-4 w-4" />
              Buat Surat Keluar
            </DialogTrigger>

            {/* ─── Create / Edit Dialog ─── */}
            <DialogContent className="sm:max-w-lg rounded-2xl">
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                    <Send className="h-5 w-5" />
                  </div>
                  <div>
                    <DialogTitle className="text-base font-semibold">
                      {editItem ? "Edit Surat Keluar" : "Buat Surat Keluar"}
                    </DialogTitle>
                    <DialogDescription className="text-xs mt-0.5">
                      {editItem
                        ? "Perbarui informasi surat keluar yang dipilih."
                        : "Sistem akan menyarankan kode klasifikasi berdasarkan perihal surat."}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                {/* Tujuan */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Tujuan Surat <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Contoh: Dinas Pendidikan Kota"
                    value={form.tujuan}
                    onChange={(e) =>
                      setForm({ ...form, tujuan: e.target.value })
                    }
                    className="rounded-xl h-10 focus-visible:ring-amber-500"
                  />
                </div>

                {/* Perihal + Smart Suggestion */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Perihal <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Ketik perihal surat untuk saran kode klasifikasi..."
                    value={form.perihal}
                    onChange={(e) => handlePerihalChange(e.target.value)}
                    className="rounded-xl h-10 focus-visible:ring-amber-500"
                  />

                  {/* ── Smart Kode Suggestion Card ── */}
                  <AnimatePresence>
                    {suggestion && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -8, height: 0 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 p-3.5 bg-amber-50 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/40 rounded-xl">
                          <div className="flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0 mt-0.5">
                              <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                                Saran Kode Klasifikasi
                              </p>
                              <p className="text-[11px] text-amber-600/90 dark:text-amber-400/80 mt-0.5 leading-relaxed">
                                Surat ini berkaitan dengan{" "}
                                <strong className="text-amber-700 dark:text-amber-300">
                                  {suggestion.keterangan}
                                </strong>
                                . Kode yang disarankan:
                              </p>
                              <div className="flex items-center gap-2.5 mt-2.5">
                                <code className="px-2.5 py-1 bg-white dark:bg-zinc-900 rounded-lg font-bold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-sm font-mono shadow-sm">
                                  {suggestion.kode}
                                </code>
                                <Button
                                  size="sm"
                                  onClick={handleApplyKode}
                                  className="h-7 text-xs bg-amber-600 hover:bg-amber-500 text-white rounded-lg gap-1.5"
                                >
                                  Gunakan Kode
                                </Button>
                                {form.nomorPrefix === suggestion.kode && (
                                  <motion.span
                                    initial={{ opacity: 0, x: -4 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium"
                                  >
                                    ✓ Diterapkan
                                  </motion.span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Nomor Surat */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Nomor Surat
                  </label>
                  <p className="text-[11px] text-muted-foreground -mt-0.5">
                    Klik &ldquo;Gunakan Kode&rdquo; di atas untuk mengisi prefix
                    otomatis
                  </p>
                  <div className="flex items-center gap-2">
                    <Input
                      value={form.nomorPrefix}
                      onChange={(e) =>
                        setForm({ ...form, nomorPrefix: e.target.value })
                      }
                      placeholder="Kode"
                      className={`w-24 rounded-xl h-10 font-mono text-center text-sm focus-visible:ring-amber-500 ${
                        form.nomorPrefix
                          ? "bg-amber-50 dark:bg-amber-950/20 border-amber-300/60 dark:border-amber-700/40"
                          : ""
                      }`}
                    />
                    <span className="text-muted-foreground font-semibold text-sm select-none">
                      /
                    </span>
                    <Input
                      value={form.nomorSuffix}
                      onChange={(e) =>
                        setForm({ ...form, nomorSuffix: e.target.value })
                      }
                      placeholder={`001/SD.02/${new Date().getFullYear()}`}
                      className="flex-1 rounded-xl h-10 font-mono text-sm focus-visible:ring-amber-500"
                    />
                  </div>
                  {form.nomorPrefix && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[11px] text-muted-foreground font-mono pt-0.5"
                    >
                      Nomor lengkap:{" "}
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">
                        {form.nomorPrefix}/{form.nomorSuffix.replace(/^\//, "")}
                      </span>
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Dialog Footer */}
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <Button
                  variant="outline"
                  onClick={handleDialogClose}
                  className="rounded-xl"
                >
                  Batal
                </Button>
                <Button
                  onClick={handleSave}
                  className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white"
                >
                  {editItem ? "Simpan Perubahan" : "Kirim Surat"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* ─── Search & Filter Bar ─── */}
      <SearchFilterBar
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Cari nomor, perihal, atau tujuan surat..."
        accentColor="focus-visible:ring-amber-500"
        rightSlot={
          <Button variant="outline" className="rounded-xl gap-2 shrink-0">
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
        }
      />

      {/* ─── Data Table ─── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
      >
        <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 dark:bg-zinc-950/60 hover:bg-slate-50/80 border-slate-100 dark:border-zinc-800/50">
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300 pl-6">
                    No. Surat
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Tujuan
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Perihal
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Tanggal
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Status
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300 text-right pr-6">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {showEmpty ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="p-0 border-0">
                      <EmptyState
                        icon={<Send className="h-8 w-8" />}
                        title={
                          noResults
                            ? "Tidak ada hasil ditemukan"
                            : "Belum ada surat keluar"
                        }
                        description={
                          noResults
                            ? `Tidak ada surat yang cocok dengan "${searchTerm}".`
                            : "Buat surat keluar pertama Anda untuk memulai."
                        }
                        action={
                          noResults ? (
                            <Button
                              variant="outline"
                              onClick={() => setSearchTerm("")}
                              className="rounded-xl"
                            >
                              Reset Pencarian
                            </Button>
                          ) : (
                            <Button
                              onClick={handleOpenCreate}
                              className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white gap-2"
                            >
                              <Plus className="h-4 w-4" />
                              Buat Surat Keluar
                            </Button>
                          )
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-slate-100 dark:border-zinc-800/50 hover:bg-amber-50/40 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      {/* No. Surat */}
                      <TableCell className="pl-6 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[12px] font-semibold text-amber-700 dark:text-amber-400 leading-tight">
                            {item.nomor}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.id}
                          </span>
                        </div>
                      </TableCell>

                      {/* Tujuan */}
                      <TableCell className="py-3.5">
                        <span className="text-sm text-slate-700 dark:text-slate-300 max-w-40 block truncate">
                          {item.tujuan}
                        </span>
                      </TableCell>

                      {/* Perihal */}
                      <TableCell className="py-3.5">
                        <span
                          className="text-sm text-slate-700 dark:text-slate-300 max-w-55 block truncate"
                          title={item.perihal}
                        >
                          {item.perihal}
                        </span>
                      </TableCell>

                      {/* Tanggal */}
                      <TableCell className="py-3.5">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {formatTanggal(item.tanggal)}
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5">
                        <StatusBadge status={item.status} />
                      </TableCell>

                      {/* Aksi */}
                      <TableCell className="pr-6 py-3.5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 transition-colors text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-amber-500">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Buka menu aksi</span>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="rounded-xl w-48"
                          >
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Aksi Surat</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setViewItem(item)}
                                className="cursor-pointer gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                Lihat Detail
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(item)}
                                className="cursor-pointer gap-2"
                              >
                                <Pencil className="h-4 w-4" />
                                Edit Surat
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setDeleteTarget(item)}
                                className="cursor-pointer gap-2 text-red-600 dark:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/30 focus:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                                Hapus Surat
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>

          {/* ─── Footer ─── */}
          {!showEmpty && (
            <CardFooter className="border-t border-slate-100 dark:border-zinc-800/50 px-6 py-3 flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Menampilkan{" "}
                <span className="font-semibold text-foreground">
                  {filteredData.length}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-foreground">
                  {data.length}
                </span>{" "}
                surat
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="rounded-lg gap-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>
                <div className="flex items-center gap-1 px-1">
                  <span className="h-7 w-7 rounded-md bg-amber-500/10 border border-amber-200/60 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 text-xs font-semibold inline-flex items-center justify-center">
                    1
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="rounded-lg gap-1"
                >
                  <span className="hidden sm:inline">Selanjutnya</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      </motion.div>

      {/* ─── Stats Strip ─── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {[
          {
            label: "Total Surat",
            value: data.length,
            color: "text-slate-700 dark:text-slate-200",
          },
          {
            label: "Terkirim",
            value: data.filter((s) => s.status === "Terkirim").length,
            color: "text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Menunggu TTD",
            value: data.filter(
              (s) => s.status === "Menunggu TTD Kepala Sekolah",
            ).length,
            color: "text-amber-600 dark:text-amber-400",
          },
          {
            label: "Bulan Ini",
            value: data.filter((s) => s.tanggal.startsWith(currentMonth))
              .length,
            color: "text-blue-600 dark:text-blue-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200/60 dark:border-zinc-800/60 px-4 py-3 flex items-center justify-between gap-2 shadow-sm"
          >
            <span className="text-xs text-muted-foreground leading-tight">
              {stat.label}
            </span>
            <span className={`text-lg font-bold tabular-nums ${stat.color}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </motion.div>

      {/* ─── Lihat Detail Dialog ─── */}
      <Dialog
        open={!!viewItem}
        onOpenChange={(open) => {
          if (!open) setViewItem(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">
                  Detail Surat Keluar
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  Informasi lengkap surat keluar yang dipilih.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {viewItem && (
            <div className="mt-3 space-y-4">
              {/* Detail rows */}
              <div className="rounded-xl border border-slate-100 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800 overflow-hidden">
                {[
                  { label: "Nomor Surat", value: viewItem.nomor, mono: true },
                  { label: "ID Arsip", value: viewItem.id, mono: true },
                  { label: "Perihal", value: viewItem.perihal },
                  { label: "Tujuan", value: viewItem.tujuan },
                  { label: "Tanggal", value: formatTanggal(viewItem.tanggal) },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex items-start gap-3 px-4 py-3">
                    <span className="text-xs text-muted-foreground w-28 shrink-0 pt-0.5 leading-relaxed">
                      {label}
                    </span>
                    <span
                      className={`text-sm flex-1 font-medium ${
                        mono
                          ? "font-mono text-amber-700 dark:text-amber-400"
                          : "text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {value}
                    </span>
                  </div>
                ))}
                <div className="flex items-start gap-3 px-4 py-3">
                  <span className="text-xs text-muted-foreground w-28 shrink-0 pt-1">
                    Status
                  </span>
                  <div className="flex-1">
                    <StatusBadge status={viewItem.status} />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between gap-2 pt-1">
                <Button
                  variant="outline"
                  onClick={() => {
                    const target = viewItem;
                    setViewItem(null);
                    handleEdit(target);
                  }}
                  className="rounded-xl text-sm gap-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Surat
                </Button>
                <Button
                  onClick={() => setViewItem(null)}
                  className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm"
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Confirm Delete Dialog ─── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Surat Keluar?"
        description="Surat ini akan dihapus permanen dari arsip. Tindakan ini tidak dapat dibatalkan."
        itemName={deleteTarget?.nomor}
        confirmLabel="Hapus Permanen"
        onConfirm={handleDelete}
      />
    </div>
  );
}
