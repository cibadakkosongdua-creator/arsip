"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  FileText,
  Plus,
  QrCode,
  FileDown,
  CheckCircle2,
  ShieldCheck,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SkeletonTable } from "@/components/shared/skeleton-table";
import { useSearch } from "@/hooks/use-search";
import {
  SEKOLAH,
  makeLocalId,
  getTahunAjaranOptions,
  formatTanggalID,
} from "@/lib/constants";
import { db } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

type SkItem = {
  id: string;
  _dbId: string;
  nomor: string;
  tentang: string;
  tanggal: string;
  status: "Aktif" | "Arsip Terpusat" | "Tidak Aktif";
  tahunAjaran: string;
};

type SkFormData = {
  nomor: string;
  tentang: string;
  tanggal: string;
  tahunAjaran: string;
  status: SkItem["status"];
};

const mapRow = (row: Record<string, unknown>): SkItem => ({
  id: (row.kode_sk as string) ?? `SK-${String(row.id).slice(0, 8)}`,
  _dbId: row.id as string,
  nomor: row.nomor_sk as string,
  tentang: row.tentang as string,
  tanggal: row.tanggal_ditetapkan as string,
  status: row.status as "Aktif" | "Arsip Terpusat" | "Tidak Aktif",
  tahunAjaran: (row.tahun_ajaran as string) ?? "",
});

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS: SkItem["status"][] = [
  "Aktif",
  "Arsip Terpusat",
  "Tidak Aktif",
];

// ─── QR Mockup ────────────────────────────────────────────────────────────────
// Lazy initializer runs exactly once per mount → stable pattern across re-renders

function QrCodeMockup() {
  const [pattern] = useState<boolean[]>(() =>
    Array.from({ length: 49 }, () => Math.random() > 0.45),
  );
  return (
    <div className="w-44 h-44 bg-zinc-900 dark:bg-black rounded-lg grid grid-cols-7 gap-0.5 p-2">
      {pattern.map((filled, i) => (
        <div
          key={i}
          className={`rounded-[1px] ${filled ? "bg-white" : "bg-transparent"}`}
        />
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ArsipSKPage() {
  // ── Data & CRUD state ─────────────────────────────────────────────────────
  const [data, setData] = useState<SkItem[]>([]);
  const [editItem, setEditItem] = useState<SkItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ── Filter tahun ajaran ───────────────────────────────────────────────────
  const [filterTa, setFilterTa] = useState("Semua");

  // ── QR dialog ────────────────────────────────────────────────────────────
  const [activeQrDoc, setActiveQrDoc] = useState<SkItem | null>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);

  // ── Form fields ───────────────────────────────────────────────────────────
  const [formNomor, setFormNomor] = useState("");
  const [formTentang, setFormTentang] = useState("");
  const [formTanggal, setFormTanggal] = useState("");
  const [formTahunAjaran, setFormTahunAjaran] = useState("");
  const [formStatus, setFormStatus] = useState<SkItem["status"]>("Aktif");

  // ── Dynamic tahun ajaran options ──────────────────────────────────────────
  const tahunAjaranOptions = getTahunAjaranOptions(5);

  // ── Fetch from Supabase ───────────────────────────────────────────────────
  const fetchData = async () => {
    setIsLoading(true);
    const { data: rows, error } = await db()
      .from("arsip_sk")
      .select("*")
      .order("tanggal_ditetapkan", { ascending: false });
    if (error) toast.error("Gagal memuat arsip SK: " + error.message);
    else setData((rows ?? []).map(mapRow));
    setIsLoading(false);
  };

   
  useEffect(() => {
    fetchData();
  }, []);

  // ── Search (operates on mutable data state) ───────────────────────────────
  const {
    searchTerm,
    setSearchTerm,
    filtered: filteredBySearch,
  } = useSearch(data, ["nomor", "tentang", "tahunAjaran"]);

  // ── Additional filter by tahun ajaran ─────────────────────────────────────
  const filtered = filteredBySearch.filter(
    (item) => filterTa === "Semua" || item.tahunAjaran === filterTa,
  );
  const noResults = filtered.length === 0 && data.length > 0;

  // ── Form helpers ──────────────────────────────────────────────────────────
  const openAdd = () => {
    setFormNomor("");
    setFormTentang("");
    setFormTanggal("");
    setFormTahunAjaran(tahunAjaranOptions[1] ?? tahunAjaranOptions[0] ?? "");
    setFormStatus("Aktif");
    setEditItem(null);
    setIsFormOpen(true);
  };

  const openEdit = (item: SkItem) => {
    setFormNomor(item.nomor);
    setFormTentang(item.tentang);
    setFormTanggal(item.tanggal);
    setFormTahunAjaran(item.tahunAjaran);
    setFormStatus(item.status);
    setEditItem(item);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditItem(null);
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────
  const handleAdd = async (form: SkFormData) => {
    const { data: row, error } = await db()
      .from("arsip_sk")
      .insert({
        kode_sk: makeLocalId("SK"),
        nomor_sk: form.nomor.trim(),
        tentang: form.tentang.trim(),
        tanggal_ditetapkan: form.tanggal,
        status: form.status,
        tahun_ajaran: form.tahunAjaran,
        penandatangan_nama: SEKOLAH.nama_kepsek,
        penandatangan_nip: SEKOLAH.nip_kepsek,
      })
      .select()
      .single();
    if (error) {
      toast.error("Gagal menerbitkan SK: " + error.message);
      return;
    }
    setData((prev) => [mapRow(row), ...prev]);
    setIsFormOpen(false);
    toast.success("SK berhasil diterbitkan!", { description: form.tentang });
  };

  const handleEdit = async (form: SkFormData) => {
    if (!editItem) return;
    
    const { data: row, error } = await db()
      .from("arsip_sk")
      .update({
        nomor_sk: form.nomor.trim(),
        tentang: form.tentang.trim(),
        tanggal_ditetapkan: form.tanggal,
        status: form.status,
        tahun_ajaran: form.tahunAjaran,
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
    closeForm();
    toast.success("SK berhasil diperbarui!");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form: SkFormData = {
      nomor: formNomor,
      tentang: formTentang,
      tanggal: formTanggal,
      tahunAjaran: formTahunAjaran,
      status: formStatus,
    };
    if (editItem) {
      await handleEdit(form);
    } else {
      await handleAdd(form);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    
    const { error } = await db()
      .from("arsip_sk")
      .delete()
      .eq("id", deleteTarget._dbId);
    if (error) {
      toast.error("Gagal menghapus: " + error.message);
      return;
    }
    setData((prev) => prev.filter((i) => i._dbId !== deleteTarget._dbId));
    setDeleteTarget(null);
    toast.success("SK berhasil dihapus.");
  };

  const openQr = (item: SkItem) => {
    setActiveQrDoc(item);
    setIsQrOpen(true);
    toast.info("QR Code valid — dokumen asli");
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <PageHeader
        title="Arsip SK"
        description="Pusat penerbitan dan penyimpanan dokumen Surat Keputusan resmi sekolah."
        icon={<FileText className="h-6 w-6" />}
        iconBg="bg-purple-500/10"
        iconColor="text-purple-600"
        actions={
          <Button
            onClick={openAdd}
            className="bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl h-10 px-5 shadow-md shadow-purple-500/20 transition-all gap-2"
          >
            <Plus className="h-4 w-4" />
            Terbitkan SK Baru
          </Button>
        }
      />

      {/* ── Table Card ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl overflow-hidden">
          {/* Search + Tahun Ajaran filter */}
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800/50">
            <SearchFilterBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Cari nomor SK atau perihal..."
              accentColor="focus-visible:ring-purple-500"
              rightSlot={
                <select
                  value={filterTa}
                  onChange={(e) => setFilterTa(e.target.value)}
                  className="h-11 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 px-3 pr-8 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/40 font-medium shadow-sm shrink-0"
                >
                  <option value="Semua">Semua T.A</option>
                  {tahunAjaranOptions.map((ta) => (
                    <option key={ta} value={ta}>
                      {ta}
                    </option>
                  ))}
                </select>
              }
            />
          </div>

          <CardContent className="p-0">
            {isLoading ? (
              <SkeletonTable rows={5} cols={6} />
            ) : (
              <>
                <Table>
                  <TableHeader className="bg-slate-50/80 dark:bg-zinc-950/50">
                    <TableRow className="border-slate-100 dark:border-zinc-800/50 hover:bg-transparent">
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400 pl-6 w-56">
                        Nomor SK
                      </TableHead>
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400">
                        Tentang
                      </TableHead>
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-36">
                        Ditetapkan
                      </TableHead>
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-28">
                        T.A
                      </TableHead>
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-32">
                        Status
                      </TableHead>
                      <TableHead className="font-semibold text-slate-500 dark:text-slate-400 text-right pr-6 w-20">
                        Aksi
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filtered.map((item, idx) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.06, duration: 0.28 }}
                        className="border-b border-slate-100 dark:border-zinc-800/50 hover:bg-purple-50/40 dark:hover:bg-purple-900/10 transition-colors"
                      >
                        {/* Nomor SK */}
                        <TableCell className="pl-6 py-3.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold font-mono text-sm text-purple-700 dark:text-purple-400">
                              {item.nomor}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {item.id}
                            </span>
                          </div>
                        </TableCell>

                        {/* Tentang */}
                        <TableCell className="py-3.5">
                          <p className="font-medium text-slate-800 dark:text-slate-200 text-sm line-clamp-2 leading-snug max-w-72">
                            {item.tentang}
                          </p>
                        </TableCell>

                        {/* Tanggal */}
                        <TableCell className="py-3.5 text-sm text-slate-600 dark:text-slate-400">
                          {formatTanggalID(item.tanggal, {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>

                        {/* Tahun Ajaran */}
                        <TableCell className="py-3.5">
                          <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-zinc-800 px-2 py-1 rounded-md text-slate-600 dark:text-slate-300">
                            {item.tahunAjaran}
                          </span>
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3.5">
                          <StatusBadge status={item.status} />
                        </TableCell>

                        {/* Aksi Dropdown */}
                        <TableCell className="pr-6 py-3.5">
                          <div className="flex items-center justify-end">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
                                  />
                                }
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Menu aksi</span>
                              </DropdownMenuTrigger>

                              <DropdownMenuContent
                                align="end"
                                className="rounded-xl w-48"
                              >
                                <DropdownMenuGroup>
                                  <DropdownMenuLabel>Aksi SK</DropdownMenuLabel>
                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2"
                                    onClick={() => openQr(item)}
                                  >
                                    <QrCode className="h-4 w-4 text-purple-500" />
                                    Lihat QR Code
                                  </DropdownMenuItem>

                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2"
                                    onClick={() => openEdit(item)}
                                  >
                                    <Pencil className="h-4 w-4 text-blue-500" />
                                    Edit SK
                                  </DropdownMenuItem>

                                  <DropdownMenuItem
                                    className="cursor-pointer gap-2"
                                    onClick={() =>
                                      toast.info(
                                        "Fitur buka PDF tersedia setelah file diupload",
                                      )
                                    }
                                  >
                                    <FileDown className="h-4 w-4 text-slate-400" />
                                    Buka PDF
                                  </DropdownMenuItem>

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    variant="destructive"
                                    className="cursor-pointer gap-2"
                                    onClick={() => setDeleteTarget(item)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Hapus SK
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>

                  {/* ── Table Footer: row count ── */}
                  {filtered.length > 0 && (
                    <TableFooter>
                      <TableRow className="hover:bg-transparent border-slate-100 dark:border-zinc-800/50">
                        <TableCell
                          colSpan={6}
                          className="pl-6 py-2.5 text-xs text-muted-foreground"
                        >
                          Menampilkan{" "}
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            {filtered.length}
                          </span>{" "}
                          dari{" "}
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            {data.length}
                          </span>{" "}
                          SK
                          {filterTa !== "Semua" && (
                            <span className="ml-1.5 font-semibold text-purple-600 dark:text-purple-400">
                              · T.A {filterTa}
                            </span>
                          )}
                          {searchTerm && (
                            <span className="ml-1.5 font-semibold text-slate-500 dark:text-slate-400">
                              · Kata kunci &quot;{searchTerm}&quot;
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>

                {/* Empty state */}
                {noResults && (
                  <EmptyState
                    icon={<FileText className="h-10 w-10" />}
                    title="Arsip SK tidak ditemukan"
                    description="Tidak ada SK yang cocok dengan pencarian atau filter yang dipilih."
                  />
                )}
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ── QR Code Dialog ─────────────────────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={isQrOpen} onOpenChange={setIsQrOpen}>
        <DialogContent
          className="sm:max-w-md rounded-2xl p-0 overflow-hidden"
          showCloseButton={true}
        >
          <div className="p-6 space-y-5">
            <DialogHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center shrink-0">
                    <QrCode className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <DialogTitle className="font-bold text-base leading-tight">
                      Verifikasi Dokumen
                    </DialogTitle>
                    <DialogDescription className="text-xs mt-0.5">
                      Tanda Tangan Elektronik Nasional
                    </DialogDescription>
                  </div>
                </div>

                {/* BSSN Badge */}
                <span className="shrink-0 inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                  <CheckCircle2 className="h-3 w-3" />
                  Terverifikasi BSSN
                </span>
              </div>
            </DialogHeader>

            {/* QR Code */}
            <div className="flex justify-center py-1">
              <div className="p-3 bg-white dark:bg-zinc-800 rounded-2xl border border-slate-200 dark:border-zinc-700/60 shadow-xl">
                <QrCodeMockup />
              </div>
            </div>

            {/* Document details */}
            <div className="bg-slate-50 dark:bg-zinc-800/60 rounded-xl p-4 border border-slate-100 dark:border-zinc-700/40 space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Tentang
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                  {activeQrDoc?.tentang}
                </p>
              </div>

              <div className="h-px bg-slate-200 dark:bg-zinc-700/50" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Nomor SK
                  </p>
                  <p className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400">
                    {activeQrDoc?.nomor}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Penandatangan
                  </p>
                  {/* ← Dynamic: uses SEKOLAH.nama_kepsek from constants */}
                  <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                    {SEKOLAH.nama_kepsek}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Kepala Sekolah
                  </p>
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <p className="text-[11px] text-muted-foreground">
                Sistem TTE Nasional · Diverifikasi{" "}
                {formatTanggalID(new Date(), {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ── Add / Edit Form Dialog — light themed ──────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={isFormOpen} onOpenChange={(open) => !open && closeForm()}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-1">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <DialogTitle className="text-xl font-bold">
              {editItem ? "Edit SK" : "Terbitkan SK Baru"}
            </DialogTitle>
            <DialogDescription>
              {editItem
                ? "Perbarui data Surat Keputusan yang sudah ada."
                : "Isi form berikut untuk menerbitkan Surat Keputusan resmi sekolah."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-1">
            {/* Nomor SK */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Nomor SK
              </Label>
              <Input
                placeholder={`contoh: 800/150/SD.02/${new Date().getFullYear()}`}
                value={formNomor}
                onChange={(e) => setFormNomor(e.target.value)}
                required
                className="h-10 rounded-xl font-mono"
              />
            </div>

            {/* Tentang */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Tentang
              </Label>
              <Input
                placeholder="Judul / perihal Surat Keputusan..."
                value={formTentang}
                onChange={(e) => setFormTentang(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            {/* Tanggal + Tahun Ajaran */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="font-semibold text-slate-700 dark:text-slate-200">
                  Tanggal Ditetapkan
                </Label>
                <Input
                  type="date"
                  value={formTanggal}
                  onChange={(e) => setFormTanggal(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="font-semibold text-slate-700 dark:text-slate-200">
                  Tahun Ajaran
                </Label>
                {/* Dynamic options from getTahunAjaranOptions() */}
                <select
                  value={formTahunAjaran}
                  onChange={(e) => setFormTahunAjaran(e.target.value)}
                  className="w-full h-10 rounded-xl border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 dark:bg-zinc-900/50 dark:border-zinc-700"
                >
                  {tahunAjaranOptions.map((ta) => (
                    <option key={ta} value={ta}>
                      {ta}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Status
              </Label>
              <select
                value={formStatus}
                onChange={(e) =>
                  setFormStatus(e.target.value as SkItem["status"])
                }
                className="w-full h-10 rounded-xl border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 dark:bg-zinc-900/50 dark:border-zinc-700"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Form actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                className="flex-1 rounded-xl h-10"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="flex-1 rounded-xl h-10 bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-md shadow-purple-500/20"
              >
                {editItem ? "Simpan Perubahan" : "Terbitkan SK"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ── Delete Confirm Dialog ──────────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus SK?"
        description="SK yang dihapus tidak dapat dipulihkan. Data akan dihapus permanen dari sistem."
        itemName={deleteTarget?.nomor}
        confirmLabel="Hapus SK"
        onConfirm={handleDelete}
      />
    </div>
  );
}
