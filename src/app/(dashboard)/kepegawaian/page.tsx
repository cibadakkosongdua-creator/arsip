"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Printer,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  Filter,
  Trash2,
  MoreVertical,
  Pencil,
  X,
  Plus,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/skeleton-table";
import { IdCardGenerator } from "@/components/dashboard/id-card-generator";
import { usePrint, getPrintCSS } from "@/hooks/use-print";
import { useSearch } from "@/hooks/use-search";
import { useConfetti } from "@/hooks/use-confetti";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { pegawaiSchema, PegawaiSchemaType } from "@/lib/schemas";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { cn } from "@/lib/utils";
import { SEKOLAH } from "@/lib/constants";
import { getSupabase, db } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

type Pegawai = {
  id: string; // UUID primary key
  nama: string;
  nip: string;
  golongan: string;
  tmt: string;
  jabatan: string;
  status: "PNS" | "PPPK" | "Honorer";
  mapel: string;
  kelengkapan: number;
  inisial: string;
  foto_url: string | null;
};

type PegawaiForm = Omit<Pegawai, "id" | "inisial">;

// ─── DB Row → local type ──────────────────────────────────────────────────────

const mapRow = (row: Record<string, unknown>): Pegawai => ({
  id: row.id as string,
  nama: row.nama as string,
  nip: (row.nip as string) ?? "-",
  golongan: (row.golongan as string) ?? "-",
  tmt: (row.tmt_golongan as string) ?? "-",
  jabatan: row.jabatan as string,
  status: row.status_kepegawaian as "PNS" | "PPPK" | "Honorer",
  mapel: (row.mata_pelajaran as string) ?? "-",
  kelengkapan: (row.kelengkapan_berkas as number) ?? 0,
  inisial:
    (row.foto_initials as string) ??
    (row.nama as string)
      .split(" ")
      .map((w: string) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  foto_url: (row.foto_url as string) || null,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STYLED_SELECT_CLASS =
  "flex h-10 w-full items-center rounded-xl border border-input bg-background px-3 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function getBarColor(pct: number) {
  if (pct === 100) return "bg-emerald-500";
  if (pct >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getBarTextColor(pct: number) {
  if (pct === 100) return "text-emerald-600 dark:text-emerald-400";
  if (pct >= 60) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

// ─── FormField helper ─────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-xs text-red-500 mt-0.5 flex items-center gap-1"
    >
      <AlertCircle className="w-3 h-3 shrink-0" />
      {message}
    </motion.p>
  );
}

// ─── PegawaiFormDialog (React Hook Form + Zod) ────────────────────────────────

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<PegawaiForm>;
  onSubmit: (form: PegawaiForm) => void;
  mode: "add" | "edit";
}

function PegawaiFormDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  mode,
}: FormDialogProps) {
  const isEdit = mode === "edit";

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PegawaiSchemaType>({
    resolver: zodResolver(pegawaiSchema),
    defaultValues: {
      nama: "",
      nip: "",
      jabatan: "",
      mapel: "",
      status: "PNS",
      golongan: "",
      tmt: "",
      kelengkapan: 0,
    },
  });

  const kelengkapan = watch("kelengkapan") ?? 0;

  // Reset / pre-fill when dialog opens
  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? {
              nama: initialData.nama ?? "",
              nip: initialData.nip ?? "",
              jabatan: initialData.jabatan ?? "",
              mapel: initialData.mapel ?? "",
              status: (initialData.status as PegawaiSchemaType["status"]) ?? "PNS",
              golongan: initialData.golongan ?? "",
              tmt: initialData.tmt ?? "",
              kelengkapan: initialData.kelengkapan ?? 0,
            }
          : undefined
      );
    }
  }, [open, reset, initialData]);

  const onValid = (data: PegawaiSchemaType) => {
    onSubmit(data as PegawaiForm);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {isEdit ? "Edit Data Pegawai" : "Tambah Data Pegawai"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui informasi pegawai. Semua perubahan akan langsung diterapkan pada kartu."
              : "Isi data pegawai baru yang akan ditambahkan ke sistem arsip kepegawaian."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onValid)} className="grid gap-4 py-2" noValidate>
          {/* Nama */}
          <div className="grid gap-1.5">
            <Label htmlFor="pf-nama">
              Nama Lengkap &amp; Gelar <span className="text-red-500">*</span>
            </Label>
            <Input
              id="pf-nama"
              placeholder="Contoh: Ahmad Riyadi, S.Pd"
              {...register("nama")}
              className={cn("rounded-xl h-10", errors.nama && "border-red-400 focus:ring-red-400")}
            />
            <FieldError message={errors.nama?.message} />
          </div>

          {/* NIP */}
          <div className="grid gap-1.5">
            <Label htmlFor="pf-nip">NIP / NUPTK</Label>
            <Input
              id="pf-nip"
              placeholder="Nomor Induk Pegawai (isi - jika tidak ada)"
              {...register("nip")}
              className="rounded-xl h-10 font-mono"
            />
            <FieldError message={errors.nip?.message} />
          </div>

          {/* Jabatan + Mapel */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="pf-jabatan">
                Jabatan <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pf-jabatan"
                placeholder="Guru Kelas VI"
                {...register("jabatan")}
                className={cn("rounded-xl h-10", errors.jabatan && "border-red-400")}
              />
              <FieldError message={errors.jabatan?.message} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pf-mapel">Mata Pelajaran</Label>
              <Input
                id="pf-mapel"
                placeholder="Tematik / PAI / -"
                {...register("mapel")}
                className="rounded-xl h-10"
              />
            </div>
          </div>

          {/* Status */}
          <div className="grid gap-1.5">
            <Label htmlFor="pf-status">Status Kepegawaian</Label>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <select
                  id="pf-status"
                  {...field}
                  className={STYLED_SELECT_CLASS}
                >
                  <option value="PNS">PNS — Pegawai Negeri Sipil</option>
                  <option value="PPPK">PPPK — Pegawai Pemerintah dengan Perjanjian Kerja</option>
                  <option value="Honorer">Honorer</option>
                </select>
              )}
            />
          </div>

          {/* Golongan + TMT */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="pf-golongan">Golongan / Jabfung</Label>
              <Input
                id="pf-golongan"
                placeholder="IV/a, IX, atau -"
                {...register("golongan")}
                className="rounded-xl h-10"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pf-tmt">TMT Golongan</Label>
              <Input
                id="pf-tmt"
                placeholder="DD-MM-YYYY"
                {...register("tmt")}
                className="rounded-xl h-10"
              />
            </div>
          </div>


          <DialogFooter className="rounded-b-2xl pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-sm"
            >
              {isSubmitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Pegawai"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}



// ─── Page ─────────────────────────────────────────────────────────────────────

export default function KepegawaianPage() {
  const router = useRouter();
  const { handlePrint, printClass } = usePrint();
  const { fire: fireConfetti } = useConfetti();

  const [data, setData] = useState<Pegawai[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editItem, setEditItem] = useState<Pegawai | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Pegawai | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("Semua");
  
  // ID Card State
  const [idCardItem, setIdCardItem] = useState<Pegawai | null>(null);

  // Auto-animate for card grid — items animate in/out automatically
  const [animateRef] = useAutoAnimate<HTMLDivElement>({ duration: 250, easing: "ease-out" });

  const { searchTerm, setSearchTerm, filtered, noResults } = useSearch(
    data as unknown as { [key: string]: unknown }[],
    ["nama", "jabatan", "status", "mapel"] as string[],
  );

  const displayData = (statusFilter === "Semua"
    ? filtered
    : filtered.filter(
        (p) => (p as unknown as Pegawai).status === statusFilter,
      )) as unknown as Pegawai[];

  const stats = useMemo(
    () => ({
      total: data.length,
      pns: data.filter((p) => p.status === "PNS").length,
      pppk: data.filter((p) => p.status === "PPPK").length,
      honorer: data.filter((p) => p.status === "Honorer").length,
    }),
    [data],
  );

  // ── Supabase fetch ───────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/pegawai");
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Gagal memuat data pegawai");
      setData((json.data ?? []).map(mapRow));
    } catch (err: any) {
      toast.error("Gagal memuat data pegawai: " + err.message);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── CRUD handlers ────────────────────────────────────────────────────────

  async function handleAdd(form: PegawaiForm) {
    if (!form.nama.trim() || !form.jabatan.trim()) {
      toast.error("Nama dan jabatan wajib diisi.");
      return;
    }
    
    try {
      const res = await fetch("/api/pegawai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.nama.trim(),
          nip: form.nip.trim() || null,
          golongan: form.golongan.trim() || null,
          tmt_golongan: form.tmt || null,
          jabatan: form.jabatan.trim(),
          status_kepegawaian: form.status,
          mata_pelajaran: form.mapel.trim() || "-",
          kelengkapan_berkas: Number(form.kelengkapan) || 0,
          foto_initials: form.nama
            .trim()
            .split(" ")
            .map((w: string) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          is_active: true,
        }),
      });
      
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Gagal menambah pegawai");

      setData((prev) => [...prev, mapRow(json.data)]);
      setIsAddOpen(false);
      toast.success(`${form.nama} berhasil ditambahkan!`);
      fireConfetti("celebrate");
    } catch (err: any) {
      toast.error("Gagal menambah: " + err.message);
    }
  }

  async function handleEdit(form: PegawaiForm) {
    if (!editItem) return;
    
    try {
      const res = await fetch("/api/pegawai", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editItem.id,
          nama: form.nama.trim(),
          nip: form.nip.trim() || null,
          golongan: form.golongan.trim() || null,
          tmt_golongan: form.tmt || null,
          jabatan: form.jabatan.trim(),
          status_kepegawaian: form.status,
          mata_pelajaran: form.mapel.trim() || "-",
          kelengkapan_berkas: Number(form.kelengkapan) || 0,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Gagal memperbarui");

      setData((prev) =>
        prev.map((p) => (p.id === editItem.id ? mapRow(json.data) : p)),
      );
      setEditItem(null);
      toast.success("Data pegawai diperbarui!");
      fireConfetti("success");
    } catch (err: any) {
      toast.error("Gagal memperbarui: " + err.message);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    
    try {
      const res = await fetch(`/api/pegawai?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Gagal menghapus");

      setData((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success("Pegawai berhasil dihapus.");
    } catch (err: any) {
      toast.error("Gagal menghapus: " + err.message);
    }
  }

  const handlePrintDUK = () => {
    handlePrint();
    setTimeout(() => toast.success("DUK berhasil dicetak"), 1400);
  };

  const printDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* Print CSS */}
      <style
        dangerouslySetInnerHTML={{
          __html: getPrintCSS("duk-print-area", "A4 landscape"),
        }}
      />

      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <PageHeader
        title="Arsip Kepegawaian"
        description="Manajemen berkas digital Guru dan Tenaga Kependidikan (Info GTK)."
        icon={<Users className="h-6 w-6" />}
        iconBg="bg-teal-500/10"
        iconColor="text-teal-600"
        actions={
          <>
            <Button
              variant="outline"
              onClick={handlePrintDUK}
              className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-950 rounded-xl h-10 px-4 gap-2"
            >
              <Printer className="h-4 w-4" />
              Cetak DUK
            </Button>

            <Button
              onClick={() => setIsAddOpen(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white rounded-xl h-10 px-4 shadow-sm shadow-teal-500/20 gap-2"
            >
              <UserPlus className="h-4 w-4" />
              Tambah Pegawai
            </Button>
          </>
        }
      />

      {/* ── Search + Filter ───────────────────────────────────────────────── */}
      <SearchFilterBar
        placeholder="Cari nama, jabatan, atau mata pelajaran..."
        value={searchTerm}
        onChange={setSearchTerm}
        accentColor="focus-visible:ring-teal-500"
        rightSlot={
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className="h-11 rounded-xl border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 gap-2 min-w-[150px] justify-between"
                />
              }
            >
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="flex-1 text-left text-sm">
                {statusFilter === "Semua" ? "Filter Status" : statusFilter}
              </span>
              {statusFilter !== "Semua" && (
                <X
                  className="h-3.5 w-3.5 text-slate-400 hover:text-slate-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    setStatusFilter("Semua");
                  }}
                />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 rounded-xl">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Status Kepegawaian</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {["Semua", "PNS", "PPPK", "Honorer"].map((s) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "cursor-pointer rounded-lg",
                      statusFilter === s &&
                        "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
                    )}
                  >
                    {s === "Semua" ? "Semua Status" : s}
                    {statusFilter === s && (
                      <CheckCircle2 className="ml-auto h-3.5 w-3.5" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      {/* ── Stats Bar ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="flex flex-wrap gap-2 items-center"
      >
        {[
          {
            label: "Total Pegawai",
            value: stats.total,
            color:
              "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-slate-200",
          },
          {
            label: "PNS",
            value: stats.pns,
            color:
              "bg-blue-50 text-blue-700 border border-blue-200/70 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800/40",
          },
          {
            label: "PPPK",
            value: stats.pppk,
            color:
              "bg-teal-50 text-teal-700 border border-teal-200/70 dark:bg-teal-900/20 dark:text-teal-300 dark:border-teal-800/40",
          },
          {
            label: "Honorer",
            value: stats.honorer,
            color:
              "bg-orange-50 text-orange-700 border border-orange-200/70 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800/40",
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

      {/* ── Loading Skeleton ─────────────────────────────────────────────── */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* ── Empty State ──────────────────────────────────────────────────── */}
      {!isLoading &&
        (noResults || displayData.length === 0) &&
        !(!searchTerm && statusFilter === "Semua") && (
          <EmptyState
            icon={<Users className="h-10 w-10" />}
            title="Tidak Ada Hasil"
            description="Tidak ada pegawai yang sesuai dengan pencarian atau filter yang dipilih."
            action={
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("Semua");
                }}
              >
                Reset Filter
              </Button>
            }
          />
        )}

      {/* ── Empty State (no data at all) ──────────────────────────────────── */}
      {!isLoading &&
        data.length === 0 &&
        !searchTerm &&
        statusFilter === "Semua" && (
          <EmptyState
            icon={<Users className="h-10 w-10" />}
            title="Belum Ada Data Pegawai"
            description="Mulai tambahkan pegawai dengan menekan tombol Tambah Pegawai."
            action={
              <Button
                onClick={() => setIsAddOpen(true)}
                className="rounded-xl bg-teal-600 hover:bg-teal-500 text-white"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Tambah Pegawai
              </Button>
            }
          />
        )}

      {/* ── Card Grid ────────────────────────────────────────────────────── */}
      {!isLoading && displayData.length > 0 && (
        <div
          ref={animateRef}
          data-tour="card-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {displayData.map((pegawai, index) => {
            // 3D tilt card via framer-motion (inline to avoid extra file)
            const TiltCard = ({ children }: { children: React.ReactNode }) => {
              const x = useMotionValue(0);
              const y = useMotionValue(0);
              const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 300, damping: 30 });
              const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 300, damping: 30 });

              return (
                <motion.div
                  key={pegawai.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.055, ease: "easeOut" }}
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    x.set((e.clientX - rect.left) / rect.width - 0.5);
                    y.set((e.clientY - rect.top) / rect.height - 0.5);
                  }}
                  onMouseLeave={() => { x.set(0); y.set(0); }}
                  className="h-full"
                >
                  {children}
                </motion.div>
              );
            };

            return (
              <TiltCard key={pegawai.id}>
                <Card className="h-full flex flex-col border-slate-200/60 dark:border-zinc-800/60 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-300/50 dark:hover:border-emerald-700/40 transition-all duration-300 bg-white dark:bg-zinc-900 overflow-hidden group">
                <CardContent className="p-0 flex flex-col flex-1">
                  {/* ── Clickable body → opens Edit dialog ─────────────── */}
                  <button
                    type="button"
                    onClick={() => setEditItem(pegawai)}
                    className="p-5 flex flex-col gap-4 flex-1 text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-inset rounded-t-xl cursor-pointer"
                  >
                    {/* Avatar + Status badge */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="relative h-[68px] w-[68px]">
                        <CircularProgressbar
                          value={pegawai.kelengkapan}
                          strokeWidth={7}
                          styles={buildStyles({
                            pathColor:
                              pegawai.kelengkapan === 100
                                ? "#10b981" // emerald-500
                                : pegawai.kelengkapan >= 50
                                ? "#f59e0b" // amber-500
                                : "#ef4444", // red-500
                            trailColor: "rgba(148, 163, 184, 0.15)",
                            strokeLinecap: "round",
                          })}
                        />
                        <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 dark:from-emerald-500 dark:to-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-teal-200/50 dark:shadow-teal-900/30 select-none overflow-hidden">
                          {pegawai.foto_url ? (
                            <img src={pegawai.foto_url} alt={pegawai.nama} className="w-full h-full object-cover" />
                          ) : (
                            pegawai.inisial
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 mt-1">
                        <StatusBadge status={pegawai.status} />
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                            pegawai.kelengkapan === 100
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-800/40"
                              : pegawai.kelengkapan >= 50
                              ? "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-800/40"
                              : "bg-red-50 text-red-700 border-red-200/60 dark:bg-red-500/10 dark:text-red-400 dark:border-red-800/40"
                          )}
                        >
                          Berkas {pegawai.kelengkapan}%
                        </span>
                      </div>
                    </div>

                    {/* Name + NIP */}
                    <div>
                      <h3 className="font-bold text-[15px] leading-snug text-slate-900 dark:text-slate-50 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-2">
                        {pegawai.nama}
                      </h3>
                      <p className="font-mono text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 tracking-tight">
                        NIP. {pegawai.nip}
                      </p>
                    </div>

                    {/* Jabatan + Mapel */}
                    <div className="space-y-1.5 mt-auto pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">
                          Jabatan
                        </span>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 text-right line-clamp-1">
                          {pegawai.jabatan}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">
                          Mata Pelajaran
                        </span>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {pegawai.mapel}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* ── Card Footer ─────────────────────────────────────── */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-zinc-950/50 border-t border-slate-100 dark:border-zinc-800/50 flex items-center justify-between">
                    {/* Berkas status */}
                    <div className="flex items-center gap-1.5">
                      {pegawai.kelengkapan === 100 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Berkas: {pegawai.kelengkapan}%
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-0.5">
                      {/* Buka Arsip → View dialog */}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const firstName = pegawai.nama.split(" ")[0].toLowerCase();
                          router.push(`/kepegawaian/${encodeURIComponent(firstName)}`);
                        }}
                        className="h-8 px-2.5 text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-xs font-semibold gap-1.5 rounded-lg"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Buka Arsip
                      </Button>

                      {/* More options dropdown */}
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
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Opsi lainnya</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="rounded-xl w-44"
                        >
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => setEditItem(pegawai)}
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit Pegawai
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            className="cursor-pointer"
                            onClick={() => setDeleteTarget(pegawai)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus Pegawai
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
              </TiltCard>
            );
          })}
        </div>
      )}
      {/* ── Add Dialog ───────────────────────────────────────────────────── */}
      <PegawaiFormDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onSubmit={handleAdd}
        mode="add"
      />

      {/* ── Edit Dialog ──────────────────────────────────────────────────── */}
      <PegawaiFormDialog
        open={!!editItem}
        onOpenChange={(open) => {
          if (!open) setEditItem(null);
        }}
        initialData={editItem ?? undefined}
        onSubmit={handleEdit}
        mode="edit"
      />



      {/* ── ID Card Generator Dialog ──────────────────────────────────────── */}
      <IdCardGenerator 
        open={!!idCardItem}
        onOpenChange={(open) => {
          if (!open) setIdCardItem(null);
        }}
        pegawai={idCardItem}
      />

      {/* ── Confirm Delete ───────────────────────────────────────────────── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Data Pegawai"
        description="Data pegawai beserta seluruh berkas yang tertaut akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan."
        itemName={deleteTarget?.nama}
        onConfirm={handleDelete}
      />

      {/* ── DUK Print Area ───────────────────────────────────────────────── */}
      <div id="duk-print-area" className={printClass}>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold uppercase underline">
            Daftar Urut Kepangkatan (DUK) Pegawai
          </h1>
          <h2 className="text-lg font-semibold uppercase">{SEKOLAH.nama}</h2>
          <p className="text-sm">Keadaan Per: {printDate}</p>
        </div>

        <table className="w-full border-collapse border border-black text-sm text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black px-3 py-2 w-8 text-center">
                No
              </th>
              <th className="border border-black px-3 py-2">Nama Pegawai</th>
              <th className="border border-black px-3 py-2">NIP / NUPTK</th>
              <th className="border border-black px-3 py-2">Status</th>
              <th className="border border-black px-3 py-2 text-center">
                Golongan
              </th>
              <th className="border border-black px-3 py-2 text-center">
                TMT Golongan
              </th>
              <th className="border border-black px-3 py-2">Jabatan</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={item.id} className={index % 2 === 0 ? "" : "bg-gray-50"}>
                <td className="border border-black px-3 py-2 text-center">
                  {index + 1}
                </td>
                <td className="border border-black px-3 py-2 font-bold">
                  {item.nama}
                </td>
                <td className="border border-black px-3 py-2">{item.nip}</td>
                <td className="border border-black px-3 py-2">{item.status}</td>
                <td className="border border-black px-3 py-2 text-center">
                  {item.golongan}
                </td>
                <td className="border border-black px-3 py-2 text-center">
                  {item.tmt}
                </td>
                <td className="border border-black px-3 py-2">
                  {item.jabatan}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-16 flex justify-end">
          <div className="text-center w-64">
            <p>Mengetahui,</p>
            <p className="font-bold">Kepala Sekolah</p>
            <div className="h-20" />
            <p className="font-bold underline">{SEKOLAH.nama_kepsek}</p>
            <p>NIP. {SEKOLAH.nip_kepsek}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
