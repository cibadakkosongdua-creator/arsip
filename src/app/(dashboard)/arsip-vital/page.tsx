"use client";

import { useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { toast } from "sonner";
import {
  Lock,
  Unlock,
  AlertTriangle,
  MapPin,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Plus,
  ShieldAlert,
  FileSearch,
  HardDriveDownload,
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
  DialogClose,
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
import {
  VitalLevelBadge,
  KondisiBadge,
} from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useSearch } from "@/hooks/use-search";
import { VAULT_PIN, makeLocalId } from "@/lib/constants";
import { db } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

type VitalKondisi = "Sangat Baik" | "Baik" | "Kusam" | "Rusak";
type VitalLevel = "Top Secret" | "Confidential" | "Restricted" | "Internal";



// ─── Constants ────────────────────────────────────────────────────────────────

const KONDISI_OPTIONS: VitalKondisi[] = [
  "Sangat Baik",
  "Baik",
  "Kusam",
  "Rusak",
];

const LEVEL_OPTIONS: VitalLevel[] = [
  "Top Secret",
  "Confidential",
  "Restricted",
  "Internal",
];

type VitalItem = {
  _dbId: string;
  id: string;
  nama: string;
  tahun: string;
  lokasi: string;
  kondisi: VitalKondisi;
  level: VitalLevel;
};

const mapVitalRow = (row: Record<string, unknown>): VitalItem => ({
  _dbId: row.id as string,
  id: (row.kode_vital as string) ?? `VTL-${String(row.id).slice(0, 8)}`,
  nama: row.nama_dokumen as string,
  tahun: (row.tahun_terbit as string) ?? "-",
  lokasi: row.lokasi_fisik as string,
  kondisi: row.kondisi as VitalKondisi,
  level: row.level_keamanan as VitalLevel,
});

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ArsipVitalPage() {
  // ── PIN lock ──────────────────────────────────────────────────────────────
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState("");
  const controls = useAnimationControls();

  // ── Data & CRUD state ──────────────────────────────────────────────────
  const [data, setData] = useState<VitalItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const fetchVitalData = async () => {
    setIsLoadingData(true);
    const { data: rows, error } = await db()
      .from("arsip_vital")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Gagal memuat arsip vital: " + error.message);
    else setData((rows ?? []).map(mapVitalRow));
    setIsLoadingData(false);
  };
  const [editItem, setEditItem] = useState<VitalItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VitalItem | null>(null);
  const [viewItem, setViewItem] = useState<VitalItem | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // ── Form fields (shared Add / Edit) ──────────────────────────────────────
  const [formNama, setFormNama] = useState("");
  const [formTahun, setFormTahun] = useState("");
  const [formLokasi, setFormLokasi] = useState("");
  const [formKondisi, setFormKondisi] = useState<VitalKondisi>("Baik");
  const [formLevel, setFormLevel] = useState<VitalLevel>("Restricted");

  // ── Search ────────────────────────────────────────────────────────────────
  const { searchTerm, setSearchTerm, filtered, noResults } = useSearch(data, [
    "nama",
    "lokasi",
    "level",
    "tahun",
  ]);

  // ── PIN unlock ────────────────────────────────────────────────────────────
  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === VAULT_PIN) {
      toast.success("Vault terbuka");
      setIsLocked(false);
      fetchVitalData(); // Fetch dari Supabase setelah unlock
    } else {
      toast.error("PIN salah! Akses ditolak.");
      await controls.start({
        x: [0, -14, 14, -11, 11, -7, 7, -3, 3, 0],
        transition: { duration: 0.55, ease: "easeInOut" },
      });
      setPin("");
    }
  };

  // ── Form helpers ──────────────────────────────────────────────────────────
  const openAdd = () => {
    setFormNama("");
    setFormTahun(String(new Date().getFullYear()));
    setFormLokasi("");
    setFormKondisi("Baik");
    setFormLevel("Restricted");
    setEditItem(null);
    setIsAddOpen(true);
  };

  const openEdit = (item: VitalItem) => {
    setFormNama(item.nama);
    setFormTahun(item.tahun);
    setFormLokasi(item.lokasi);
    setFormKondisi(item.kondisi);
    setFormLevel(item.level);
    setEditItem(item);
    setIsAddOpen(true);
  };

  const closeForm = () => {
    setIsAddOpen(false);
    setEditItem(null);
  };

  // ── CRUD handlers (Supabase) ───────────────────────────────────────────
  const handleAdd = async (form: Omit<VitalItem, "_dbId" | "id">) => {
    const { data: row, error } = await db()
      .from("arsip_vital")
      .insert({
        kode_vital: makeLocalId("VTL"),
        nama_dokumen: form.nama.trim(),
        tahun_terbit: form.tahun.trim() || null,
        lokasi_fisik: form.lokasi.trim(),
        kondisi: form.kondisi,
        level_keamanan: form.level,
      })
      .select()
      .single();
    if (error) {
      toast.error("Gagal menambah: " + error.message);
      return;
    }
    setData((prev) => [...prev, mapVitalRow(row)]);
    closeForm();
    toast.success("Dokumen vital berhasil ditambahkan!");
  };

  const handleEdit = async (form: Omit<VitalItem, "_dbId" | "id">) => {
    if (!editItem) return;
    const { data: row, error } = await db()
      .from("arsip_vital")
      .update({
        nama_dokumen: form.nama.trim(),
        tahun_terbit: form.tahun.trim() || null,
        lokasi_fisik: form.lokasi.trim(),
        kondisi: form.kondisi,
        level_keamanan: form.level,
      })
      .eq("id", editItem._dbId)
      .select()
      .single();
    if (error) {
      toast.error("Gagal memperbarui: " + error.message);
      return;
    }
    setData((prev) =>
      prev.map((i) => (i._dbId === editItem._dbId ? mapVitalRow(row) : i)),
    );
    closeForm();
    toast.success("Dokumen diperbarui!");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form: Omit<VitalItem, "_dbId" | "id"> = {
      nama: formNama,
      tahun: formTahun,
      lokasi: formLokasi,
      kondisi: formKondisi,
      level: formLevel,
    };
    if (editItem) {
      handleEdit(form);
    } else {
      handleAdd(form);
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setData((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("Dokumen dihapus.");
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ── PIN Lock Screen — stays red-themed (intentional) ───────────────────
  // ═══════════════════════════════════════════════════════════════════════════
  if (isLocked) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-10rem)]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-sm"
        >
          <Card className="border-red-200/60 dark:border-red-900/40 shadow-2xl shadow-red-500/10 bg-white dark:bg-zinc-900 overflow-hidden">
            {/* Accent gradient bar */}
            <div className="h-1.5 bg-gradient-to-r from-red-500 via-rose-500 to-red-600" />

            <div className="p-8 flex flex-col items-center text-center gap-6">
              {/* Lock icon */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.4, type: "spring" }}
                className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center shadow-inner"
              >
                <Lock className="h-10 w-10 text-red-600 dark:text-red-400" />
              </motion.div>

              {/* Title + description */}
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-red-700 dark:text-red-400 tracking-tight">
                  Vault Arsip Vital
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  Area berkeamanan tinggi. Masukkan PIN 4 digit untuk mengakses
                  koordinat lokasi arsip vital sekolah.
                </p>
              </div>

              {/* PIN Form */}
              <form onSubmit={handleUnlock} className="w-full space-y-3">
                <motion.div animate={controls}>
                  <Input
                    type="password"
                    placeholder="● ● ● ●"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    maxLength={4}
                    autoFocus
                    className="h-14 text-center text-3xl tracking-[0.7em] font-bold rounded-xl border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 focus-visible:ring-red-500/60 placeholder:text-slate-300 dark:placeholder:text-zinc-600"
                  />
                </motion.div>

                <p className="text-[11px] text-muted-foreground">
                  Ketik{" "}
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                    1234
                  </span>{" "}
                  untuk demo
                </p>

                <Button
                  type="submit"
                  className="w-full h-12 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-[15px] shadow-lg shadow-red-500/25 transition-all gap-2"
                >
                  <Lock className="h-4 w-4" />
                  Buka Brankas Digital
                </Button>
              </form>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ── Unlocked View ──────────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <PageHeader
        title="Vault Arsip Vital"
        description="Pusat perlindungan (Disaster Recovery) dan pelacakan koordinat dokumen tak tergantikan."
        icon={<Unlock className="h-6 w-6" />}
        iconBg="bg-red-500/10"
        iconColor="text-red-600"
        actions={
          <div className="flex items-center gap-2">
            <Button
              onClick={openAdd}
              className="bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl h-10 px-5 shadow-md shadow-red-500/20 transition-all gap-2"
            >
              <Plus className="h-4 w-4" />
              Tambah Dokumen
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsLocked(true);
                setPin("");
              }}
              className="border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/60 rounded-xl h-10 px-5 gap-2"
            >
              <Lock className="h-4 w-4" />
              Kunci Kembali
            </Button>
          </div>
        }
      />

      {/* ── Warning Banner ────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="flex items-center gap-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl px-5 py-3.5"
      >
        <div className="w-8 h-8 bg-red-100 dark:bg-red-900/40 rounded-lg flex items-center justify-center shrink-0">
          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-red-800 dark:text-red-300">
            PERINGATAN: Dilarang Membawa Fisik Keluar Area Sekolah
          </p>
          <p className="text-xs text-red-600/70 dark:text-red-400/60 mt-0.5">
            Sesuai Pasal 11 Perda Kearsipan · Pelanggaran dikenakan sanksi
            hukum.
          </p>
        </div>
      </motion.div>

      {/* ── Table Card ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <Card className="border-red-200/40 dark:border-red-900/30 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl overflow-hidden">
          {/* Search bar */}
          <div className="p-4 border-b border-slate-100 dark:border-zinc-800/50">
            <SearchFilterBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Cari nama dokumen vital, lokasi, atau level..."
              accentColor="focus-visible:ring-red-500"
            />
          </div>

          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/80 dark:bg-zinc-950/50">
                <TableRow className="border-slate-100 dark:border-zinc-800/50 hover:bg-transparent">
                  <TableHead className="font-semibold text-slate-500 dark:text-slate-400 pl-6 w-28">
                    ID
                  </TableHead>
                  <TableHead className="font-semibold text-slate-500 dark:text-slate-400">
                    Nama Dokumen
                  </TableHead>
                  <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-20 text-center">
                    Tahun
                  </TableHead>
                  <TableHead className="font-semibold text-slate-500 dark:text-slate-400">
                    Lokasi Fisik
                  </TableHead>
                  <TableHead className="font-semibold text-slate-500 dark:text-slate-400 w-28">
                    Kondisi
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
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.07, duration: 0.28 }}
                    className="border-b border-slate-100 dark:border-zinc-800/50 hover:bg-red-50/30 dark:hover:bg-red-900/10 transition-colors"
                  >
                    {/* ID */}
                    <TableCell className="pl-6 py-3.5">
                      <span className="font-mono text-xs font-bold text-muted-foreground bg-slate-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
                        {item.id}
                      </span>
                    </TableCell>

                    {/* Nama + Level badge */}
                    <TableCell className="py-3.5">
                      <div className="flex flex-col gap-1.5 max-w-xs">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-snug">
                          {item.nama}
                        </span>
                        <VitalLevelBadge level={item.level} />
                      </div>
                    </TableCell>

                    {/* Tahun */}
                    <TableCell className="text-center py-3.5">
                      <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">
                        {item.tahun}
                      </span>
                    </TableCell>

                    {/* Lokasi */}
                    <TableCell className="py-3.5">
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg w-fit">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {item.lokasi}
                        </span>
                      </div>
                    </TableCell>

                    {/* Kondisi */}
                    <TableCell className="py-3.5">
                      <KondisiBadge kondisi={item.kondisi} />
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
                                className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg"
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
                              <DropdownMenuLabel>
                                Aksi Dokumen
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() => setViewItem(item)}
                              >
                                <Eye className="h-4 w-4 text-red-500" />
                                Lihat Salinan
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() => openEdit(item)}
                              >
                                <Pencil className="h-4 w-4 text-blue-500" />
                                Edit Dokumen
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                variant="destructive"
                                className="cursor-pointer gap-2"
                                onClick={() => setDeleteTarget(item)}
                              >
                                <Trash2 className="h-4 w-4" />
                                Hapus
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
                      dokumen vital
                      {searchTerm && (
                        <span className="ml-1.5 font-semibold text-red-600 dark:text-red-400">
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
                icon={<Lock className="h-10 w-10" />}
                title="Dokumen vital tidak ditemukan"
                description={`Tidak ada dokumen yang cocok dengan pencarian "${searchTerm}".`}
              />
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ── Viewer Dialog (Lihat Salinan) — light themed ───────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Dialog
        open={viewItem !== null}
        onOpenChange={(open) => !open && setViewItem(null)}
      >
        <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden">
          {/* Header strip */}
          <div className="h-1 bg-gradient-to-r from-red-500 via-rose-500 to-red-600" />

          <div className="p-6 space-y-5">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-11 h-11 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center shrink-0">
                  <FileSearch className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold leading-tight">
                    Detail Dokumen Vital
                  </DialogTitle>
                  <DialogDescription className="text-xs mt-0.5">
                    Informasi & koordinat penyimpanan fisik
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {/* Nama dokumen */}
            <div className="bg-slate-50 dark:bg-zinc-800/60 rounded-xl p-4 border border-slate-200/70 dark:border-zinc-700/40">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
                Nama Dokumen
              </p>
              <p className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-snug">
                {viewItem?.nama}
              </p>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Kode Vital */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Kode Vital
                </p>
                <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-300 px-2.5 py-1.5 rounded-lg inline-block">
                  {viewItem?.id}
                </span>
              </div>

              {/* Tahun Terbit */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Tahun Terbit
                </p>
                <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">
                  {viewItem?.tahun}
                </span>
              </div>

              {/* Kondisi */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Kondisi Fisik
                </p>
                {viewItem && <KondisiBadge kondisi={viewItem.kondisi} />}
              </div>

              {/* Level */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Level Keamanan
                </p>
                {viewItem && <VitalLevelBadge level={viewItem.level} />}
              </div>
            </div>

            {/* Lokasi */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Lokasi Fisik
              </p>
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-800 px-3 py-2.5 rounded-lg">
                <MapPin className="h-4 w-4 text-red-500 shrink-0" />
                <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {viewItem?.lokasi}
                </span>
              </div>
            </div>

            {/* Storage note */}
            <div className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 rounded-xl px-4 py-3">
              <HardDriveDownload className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                Dokumen fisik tersimpan aman. Akses scan digital memerlukan
                koneksi storage.
              </p>
            </div>

            {/* Close button */}
            <DialogClose
              render={
                <Button
                  variant="outline"
                  className="w-full rounded-xl h-10 border-slate-200 dark:border-zinc-700"
                />
              }
            >
              Tutup
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ── Add / Edit Form Dialog — light themed ──────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={isAddOpen} onOpenChange={(open) => !open && closeForm()}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-1">
              <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-xl font-bold">
              {editItem ? "Edit Dokumen Vital" : "Tambah Dokumen Vital"}
            </DialogTitle>
            <DialogDescription>
              {editItem
                ? "Perbarui data dokumen vital yang sudah tercatat."
                : "Daftarkan dokumen vital baru ke dalam vault keamanan sekolah."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-1">
            {/* Nama Dokumen */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Nama Dokumen
              </Label>
              <Input
                placeholder="contoh: Sertifikat Hak Milik Tanah Sekolah"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            {/* Tahun + Lokasi */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="font-semibold text-slate-700 dark:text-slate-200">
                  Tahun Terbit
                </Label>
                <Input
                  placeholder="contoh: 1980"
                  value={formTahun}
                  onChange={(e) => setFormTahun(e.target.value)}
                  required
                  maxLength={4}
                  className="h-10 rounded-xl font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="font-semibold text-slate-700 dark:text-slate-200">
                  Level Keamanan
                </Label>
                <select
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value as VitalLevel)}
                  className="w-full h-10 rounded-xl border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40 dark:bg-zinc-900/50 dark:border-zinc-700"
                >
                  {LEVEL_OPTIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Lokasi Fisik */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Lokasi Fisik
              </Label>
              <Input
                placeholder="contoh: Brankas Kepsek (Laci A)"
                value={formLokasi}
                onChange={(e) => setFormLokasi(e.target.value)}
                required
                className="h-10 rounded-xl font-mono"
              />
            </div>

            {/* Kondisi */}
            <div className="space-y-1.5">
              <Label className="font-semibold text-slate-700 dark:text-slate-200">
                Kondisi Dokumen
              </Label>
              <select
                value={formKondisi}
                onChange={(e) => setFormKondisi(e.target.value as VitalKondisi)}
                className="w-full h-10 rounded-xl border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40 dark:bg-zinc-900/50 dark:border-zinc-700"
              >
                {KONDISI_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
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
                className="flex-1 rounded-xl h-10 bg-red-600 hover:bg-red-500 text-white font-semibold shadow-md shadow-red-500/20"
              >
                {editItem ? "Simpan Perubahan" : "Tambah Dokumen"}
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
        title="Hapus Dokumen Vital?"
        description="Dokumen yang dihapus tidak dapat dipulihkan dari vault. Pastikan ada salinan fisik yang terjaga."
        itemName={deleteTarget?.nama}
        confirmLabel="Hapus Dokumen"
        onConfirm={handleDelete}
      />
    </div>
  );
}
