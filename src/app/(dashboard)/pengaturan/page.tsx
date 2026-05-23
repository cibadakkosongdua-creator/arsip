"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { DragEvent, ChangeEvent } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Settings,
  FileText,
  PenLine,
  Stamp,
  Upload,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Building2,
  RefreshCw,
  ImageIcon,
  Info,
  Pencil,
  X,
  Save,
  Loader2,
  Eye,
  CheckCheck,
  Circle,
  Users,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KopSurat } from "@/components/shared/kop-surat";
import { TtdStempel } from "@/components/shared/ttd-stempel";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useSekolahAssets } from "@/hooks/use-sekolah-assets";
import { SEKOLAH } from "@/lib/constants";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type AssetType = "kop" | "ttd" | "stempel";
type ActiveTab = "aset" | "preview" | "sekolah";

const TYPE_LABELS: Record<AssetType, string> = {
  kop: "Kop Surat",
  ttd: "Tanda Tangan",
  stempel: "Stempel",
};

const CHECKER_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23e2e8f0'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23e2e8f0'/%3E%3Crect x='8' width='8' height='8' fill='%23f8fafc'/%3E%3Crect y='8' width='8' height='8' fill='%23f8fafc'/%3E%3C/svg%3E")`;

// ─── UploadCard ───────────────────────────────────────────────────────────────

interface UploadCardProps {
  type: AssetType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentClass: string;
  badgeLabel: string;
  maxSizeMB: number;
  accept: string;
  securityNote?: string;
  previewAspect: "wide" | "square";
  desc: string;
  currentUrl: string | null;
  isAssetsLoading: boolean;
  onUpload: (type: AssetType, file: File) => Promise<void>;
  onDelete: (type: AssetType) => Promise<void>;
}

function UploadCard({
  type,
  title,
  subtitle,
  icon,
  accentClass,
  badgeLabel,
  maxSizeMB,
  accept,
  securityNote,
  previewAspect,
  desc,
  currentUrl,
  isAssetsLoading,
  onUpload,
  onDelete,
}: UploadCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasFile = !!currentUrl;

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`Maksimum ${maxSizeMB}MB untuk ${title}`);
        return;
      }
      setIsUploading(true);
      try {
        await onUpload(type, file);
      } finally {
        setIsUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [type, title, maxSizeMB, onUpload],
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  return (
    <>
      <div
        className={cn(
          "rounded-2xl border bg-white dark:bg-zinc-900 overflow-hidden transition-all duration-300",
          "hover:shadow-md hover:-translate-y-0.5",
          hasFile
            ? "border-slate-200 dark:border-zinc-800 shadow-sm"
            : "border-slate-200/70 dark:border-zinc-800/60",
        )}
      >
        {/* ── Top colored indicator ── */}
        <div
          className={cn(
            "h-0.5 w-full",
            accentClass.split(" ")[0].replace("bg-", "bg-").replace("/10", ""),
          )}
        />

        {/* ── Header ── */}
        <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                accentClass,
              )}
            >
              {icon}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 leading-tight">
                {title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isAssetsLoading ? (
              <div className="h-6 w-20 rounded-full bg-slate-100 dark:bg-zinc-800 animate-pulse shrink-0" />
            ) : hasFile ? (
              <motion.div
                key="set"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/40 gap-1.5 text-xs shrink-0">
                  <CheckCircle2 className="h-3 w-3" /> Aktif
                </Badge>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground gap-1.5 shrink-0"
                >
                  <Circle className="h-2.5 w-2.5" /> Belum ada
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Preview / Drop Zone ── */}
        <div className="px-5 pb-5 space-y-3">
          <AnimatePresence mode="wait">
            {isAssetsLoading ? (
              <motion.div
                key="skel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "rounded-xl bg-slate-100 dark:bg-zinc-800 animate-pulse",
                  previewAspect === "wide" ? "h-20" : "h-32",
                )}
              />
            ) : hasFile ? (
              <motion.div
                key="prev"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !isUploading && inputRef.current?.click()}
                className={cn(
                  "relative rounded-xl overflow-hidden border cursor-pointer group",
                  "border-slate-200 dark:border-zinc-700",
                  previewAspect === "wide" ? "h-20" : "h-32",
                )}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: CHECKER_BG,
                    backgroundSize: "16px 16px",
                  }}
                />
                <img
                  src={currentUrl!}
                  alt={title}
                  className="relative z-10 object-contain w-full h-full p-3 group-hover:scale-105 transition-transform duration-300 drop-shadow-sm"
                />
                <div className="absolute inset-0 z-20 bg-black/0 group-hover:bg-black/35 transition-colors duration-200 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-lg">
                    <Upload className="h-3.5 w-3.5" /> Klik untuk ganti
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="drop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDragEnd={() => setIsDragging(false)}
                onClick={() => !isUploading && inputRef.current?.click()}
                className={cn(
                  "rounded-xl border-2 border-dashed cursor-pointer",
                  "flex flex-col items-center justify-center gap-2.5 transition-all duration-200",
                  previewAspect === "wide" ? "h-20" : "h-32",
                  isDragging
                    ? "border-blue-400 bg-blue-50 dark:bg-blue-900/10 scale-[0.98]"
                    : "border-slate-200 dark:border-zinc-700 hover:border-slate-300 hover:bg-slate-50/60 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/30",
                )}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-5 w-5 rounded-full border-2 border-slate-200 border-t-blue-500 animate-spin" />
                    <p className="text-[11px] text-muted-foreground font-medium">
                      Mengupload...
                    </p>
                  </div>
                ) : (
                  <>
                    <div
                      className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                        isDragging
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-500"
                          : "bg-slate-100 dark:bg-zinc-800 text-slate-400",
                      )}
                    >
                      <ImageIcon className="h-4.5 w-4.5" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {isDragging
                          ? "Lepaskan di sini"
                          : "Seret atau klik untuk pilih"}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {badgeLabel}
                      </p>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleChange}
            tabIndex={-1}
          />

          {/* Security note */}
          {securityNote && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/20 px-3 py-2">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed">
                {securityNote}
              </p>
            </div>
          )}

          {/* Desc hint */}
          <p className="text-[11px] text-muted-foreground leading-relaxed px-0.5">
            {desc}
          </p>

          {/* Buttons */}
          <div className="flex gap-2 pt-0.5">
            <Button
              size="sm"
              variant="outline"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="flex-1 h-9 rounded-xl gap-2 text-xs font-medium"
            >
              <Upload className="h-3.5 w-3.5" />
              {hasFile ? "Ganti" : "Upload"}
            </Button>
            <AnimatePresence>
              {hasFile && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ overflow: "hidden" }}
                >
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isUploading}
                    onClick={() => setDeleteOpen(true)}
                    className="h-9 rounded-xl gap-1.5 text-xs whitespace-nowrap text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-900/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Hapus
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Hapus ${title}?`}
        description={`File akan dihapus permanen. Dokumen tidak akan memiliki ${title.toLowerCase()} sampai diupload ulang.`}
        confirmLabel="Ya, Hapus"
        variant="danger"
        onConfirm={() => onDelete(type)}
      />
    </>
  );
}

// ─── Asset step indicator ─────────────────────────────────────────────────────

function AssetSteps({ urlMap }: { urlMap: Record<AssetType, string | null> }) {
  const steps: { type: AssetType; label: string; icon: React.ReactNode }[] = [
    {
      type: "kop",
      label: "Kop Surat",
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      type: "ttd",
      label: "TTD Kepsek",
      icon: <PenLine className="h-3.5 w-3.5" />,
    },
    {
      type: "stempel",
      label: "Stempel",
      icon: <Stamp className="h-3.5 w-3.5" />,
    },
  ];
  const done = Object.values(urlMap).filter(Boolean).length;

  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
      <div className="flex items-center gap-2 flex-1">
        {steps.map((step, i) => {
          const isDone = !!urlMap[step.type];
          return (
            <div key={step.type} className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-300 flex-1 justify-center",
                  isDone
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
                    : "bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 border border-transparent",
                )}
              >
                {isDone ? (
                  <CheckCheck className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  step.icon
                )}
                <span className="hidden sm:inline">{step.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    "w-4 h-px shrink-0 transition-all duration-500",
                    isDone
                      ? "bg-emerald-300 dark:bg-emerald-700"
                      : "bg-slate-200 dark:bg-zinc-700",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="shrink-0 pl-3 border-l border-slate-200 dark:border-zinc-700 text-center">
        <span
          className={cn(
            "text-sm font-bold tabular-nums",
            done === 3
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-slate-700 dark:text-slate-300",
          )}
        >
          {done}/3
        </span>
        <p className="text-[10px] text-muted-foreground mt-0.5 whitespace-nowrap">
          aset siap
        </p>
      </div>
    </div>
  );
}

// ─── Sekolah data types & config ──────────────────────────────────────────────

interface SekolahData {
  nama: string;
  npsn: string;
  nss: string;
  alamat: string;
  kota: string;
  kode_pos: string;
  telepon: string;
  email: string;
  website: string;
  nama_kepsek: string;
  nip_kepsek: string;
  jabatan_kepsek: string;
  kode_surat: string;
}

const DEFAULT_SEKOLAH: SekolahData = {
  nama: SEKOLAH.nama,
  npsn: SEKOLAH.npsn,
  nss: "",
  alamat: SEKOLAH.alamat,
  kota: SEKOLAH.kota,
  kode_pos: SEKOLAH.kode_pos,
  telepon: SEKOLAH.telepon,
  email: SEKOLAH.email,
  website: "",
  nama_kepsek: SEKOLAH.nama_kepsek,
  nip_kepsek: SEKOLAH.nip_kepsek,
  jabatan_kepsek: "Kepala Sekolah",
  kode_surat: SEKOLAH.kode_surat,
};

const SEKOLAH_FIELDS: {
  key: keyof SekolahData;
  label: string;
  placeholder: string;
  required?: boolean;
  span?: boolean;
}[] = [
  {
    key: "nama",
    label: "Nama Sekolah",
    placeholder: "SD Negeri 02 Cibadak",
    required: true,
    span: true,
  },
  { key: "npsn", label: "NPSN", placeholder: "20xxxxxx" },
  { key: "nss", label: "NSS", placeholder: "101xxxxxxxxxxxxx" },
  {
    key: "alamat",
    label: "Alamat",
    placeholder: "Jl. Raya Cibadak No. 02",
    required: true,
    span: true,
  },
  {
    key: "kota",
    label: "Kota / Kabupaten",
    placeholder: "Kab. Sukabumi",
    required: true,
  },
  { key: "kode_pos", label: "Kode Pos", placeholder: "43351" },
  { key: "telepon", label: "Telepon", placeholder: "(0266) 531-xxx" },
  { key: "email", label: "Email", placeholder: "sdn02cibadak@gmail.com" },
  {
    key: "website",
    label: "Website",
    placeholder: "https://sdn02cibadak.sch.id",
  },
  {
    key: "nama_kepsek",
    label: "Kepala Sekolah",
    placeholder: "Drs. Budi Santoso, M.Pd",
    required: true,
    span: true,
  },
  {
    key: "nip_kepsek",
    label: "NIP Kepala Sekolah",
    placeholder: "19700101 199512 1 001",
  },
  { key: "jabatan_kepsek", label: "Jabatan", placeholder: "Kepala Sekolah" },
  {
    key: "kode_surat",
    label: "Kode Surat",
    placeholder: "SD.02",
    required: true,
  },
];

const CARD_CONFIGS: Omit<
  UploadCardProps,
  "currentUrl" | "isAssetsLoading" | "onUpload" | "onDelete"
>[] = [
  {
    type: "kop",
    title: "Kop Surat",
    subtitle: "Header resmi setiap dokumen",
    icon: <FileText className="h-5 w-5" />,
    accentClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    badgeLabel: "PNG/JPG/WebP · Max 5MB",
    maxSizeMB: 5,
    accept: "image/png,image/jpeg,image/webp",
    previewAspect: "wide",
    desc: "PNG landscape 2480×350px. Cantumkan logo, nama sekolah, dan alamat.",
  },
  {
    type: "ttd",
    title: "TTD Kepala Sekolah",
    subtitle: "Tanda tangan digital kepsek",
    icon: <PenLine className="h-5 w-5" />,
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    badgeLabel: "PNG transparan · Max 1MB",
    maxSizeMB: 1,
    accept: "image/png",
    securityNote: "Tersimpan di storage privat. Hanya bisa diakses oleh admin.",
    previewAspect: "square",
    desc: "Scan TTD, lalu hapus background dengan remove.bg agar transparan.",
  },
  {
    type: "stempel",
    title: "Stempel Sekolah",
    subtitle: "Cap resmi bulat sekolah",
    icon: <Stamp className="h-5 w-5" />,
    accentClass: "bg-red-500/10 text-red-600 dark:text-red-400",
    badgeLabel: "PNG transparan · Max 2MB",
    maxSizeMB: 2,
    accept: "image/png",
    previewAspect: "square",
    desc: "Akan menumpuk di belakang TTD, rotasi -12°, opacity 65%.",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PengaturanPage() {
  const { kopUrl, ttdUrl, stempelUrl, isLoading, refresh } = useSekolahAssets();
  const [activeTab, setActiveTab] = useState<ActiveTab>("aset");

  // ── Sekolah data state ──────────────────────────────────────────────────
  const [sekolahData, setSekolahData] = useState<SekolahData>(DEFAULT_SEKOLAH);
  const [editForm, setEditForm] = useState<SekolahData>(DEFAULT_SEKOLAH);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);

  useEffect(() => {
    setIsLoadingInfo(true);
    fetch("/api/sekolah")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const sanitized = Object.fromEntries(
            Object.entries(res.data).map(([k, v]) => [k, v === null ? "" : v]),
          );
          const filled: SekolahData = { ...DEFAULT_SEKOLAH, ...sanitized };
          setSekolahData(filled);
          setEditForm(filled);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingInfo(false));
  }, []);

  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const urlMap: Record<AssetType, string | null> = {
    kop: kopUrl,
    ttd: ttdUrl,
    stempel: stempelUrl,
  };

  // ── Handlers ──────────────────────────────────────────────────────────────

  async function handleUpload(type: AssetType, file: File) {
    const fd = new FormData();
    fd.append("type", type);
    fd.append("file", file);
    const toastId = toast.loading(`Mengupload ${TYPE_LABELS[type]}...`);
    try {
      const res = await fetch("/api/assets", { method: "POST", body: fd });
      const result = await res.json();
      toast.dismiss(toastId);
      if (result.success) {
        toast.success(
          result.message ?? `${TYPE_LABELS[type]} berhasil diupload!`,
        );
        refresh();
      } else {
        toast.error(result.error ?? "Upload gagal.");
      }
    } catch {
      toast.dismiss(toastId);
      toast.error("Tidak bisa terhubung ke server.");
    }
  }

  async function handleDelete(type: AssetType) {
    try {
      const res = await fetch(`/api/assets?type=${type}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message ?? `${TYPE_LABELS[type]} dihapus`);
        refresh();
      } else {
        toast.error(result.error ?? "Gagal menghapus.");
      }
    } catch {
      toast.error("Tidak bisa terhubung ke server.");
    }
  }

  async function handleSaveSekolah() {
    setIsSaving(true);
    try {
      const res = await fetch("/api/sekolah", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const result = await res.json();
      if (result.success) {
        setSekolahData({ ...editForm });
        setIsEditing(false);
        toast.success(result.message ?? "Informasi sekolah disimpan!");
        if (result.demo)
          toast.info("Sambungkan Supabase agar tersimpan permanen", {
            duration: 5000,
          });
      } else {
        toast.error(result.error ?? "Gagal menyimpan.");
      }
    } catch {
      toast.error("Tidak bisa terhubung ke server.");
    } finally {
      setIsSaving(false);
    }
  }

  // ── Tabs config ────────────────────────────────────────────────────────────

  const TABS: {
    key: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "aset", label: "Aset Dokumen", icon: Upload },
    { key: "preview", label: "Preview", icon: Eye },
    { key: "sekolah", label: "Informasi Sekolah", icon: Building2 },
  ];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-5">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <Settings className="h-5 w-5 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Pengaturan Sistem
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Kelola identitas sekolah dan aset dokumen resmi
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={() => {
            refresh();
            toast.info("Memuat ulang aset...");
          }}
          className="rounded-xl gap-2 h-9 shrink-0"
        >
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </motion.div>

      {/* ── Tabs ── */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <div className="flex gap-1 bg-slate-100 dark:bg-zinc-800/60 rounded-2xl p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                activeTab === tab.key
                  ? "bg-white dark:bg-zinc-900 text-slate-900 dark:text-slate-50 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
              )}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Tab Content ── */}
      <AnimatePresence mode="wait">
        {/* ══ TAB: ASET DOKUMEN ══════════════════════════════════════════════ */}
        {activeTab === "aset" && (
          <motion.div
            key="aset"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-4"
          >
            {/* Step indicator */}
            <AssetSteps urlMap={urlMap} />

            {/* 3-column card grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CARD_CONFIGS.map((cfg, i) => (
                <motion.div
                  key={cfg.type}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.3 }}
                >
                  <UploadCard
                    {...cfg}
                    currentUrl={urlMap[cfg.type]}
                    isAssetsLoading={isLoading}
                    onUpload={handleUpload}
                    onDelete={handleDelete}
                  />
                </motion.div>
              ))}
            </div>

            {/* Info note */}
            <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20">
              <Info className="h-4 w-4 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                Setelah upload, buka tab <strong>Preview</strong> untuk melihat
                hasil tampilan dokumen secara langsung. Aset tersimpan aman di
                Supabase Storage dengan akses terenkripsi.
              </p>
            </div>
          </motion.div>
        )}

        {/* ══ TAB: PREVIEW ══════════════════════════════════════════════════ */}
        {activeTab === "preview" && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/40">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Preview Dokumen A4
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Traffic light dots */}
                  <div className="w-3 h-3 rounded-full bg-red-400 dark:bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-400 dark:bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400 dark:bg-emerald-500/70" />
                </div>
              </div>

              {/* Preview canvas */}
              <div
                className="relative bg-slate-200 dark:bg-zinc-950 overflow-hidden"
                style={{ height: 520 }}
              >
                <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:20px_20px] opacity-40" />

                {/* A4 Paper — 794px wide at 96dpi */}
                <div
                  className="absolute bg-white shadow-2xl shadow-black/20"
                  style={{
                    width: 794,
                    left: "calc(50% - 397px)",
                    top: 32,
                    transform: "scale(0.56)",
                    transformOrigin: "top center",
                    padding: "36px 52px 52px",
                    fontFamily: "'Times New Roman', Times, serif",
                    fontSize: 13,
                    color: "#111827",
                    minHeight: 560,
                    borderRadius: 2,
                  }}
                >
                  <KopSurat kopUrl={kopUrl} isLoading={isLoading} />

                  <div
                    style={{
                      textAlign: "center",
                      marginBottom: 20,
                      marginTop: 16,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: "bold",
                        fontSize: 15,
                        letterSpacing: 3,
                        textDecoration: "underline",
                        textUnderlineOffset: 4,
                      }}
                    >
                      SURAT KETERANGAN
                    </div>
                    <div style={{ marginTop: 5, fontSize: 12 }}>
                      Nomor: 421.2/SKT/001/
                      {sekolahData.kode_surat || SEKOLAH.kode_surat}/2025
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 12.5,
                      lineHeight: 1.9,
                      textAlign: "justify",
                    }}
                  >
                    <p style={{ marginBottom: 10 }}>
                      Yang bertanda tangan di bawah ini, Kepala{" "}
                      {sekolahData.nama || SEKOLAH.nama},{" "}
                      {sekolahData.kota || SEKOLAH.kota}, menerangkan bahwa:
                    </p>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "120px 12px 1fr",
                        gap: "2px 0",
                        paddingLeft: 24,
                        marginBottom: 14,
                      }}
                    >
                      <span>Nama Siswa</span>
                      <span>:</span>
                      <span style={{ fontWeight: "bold" }}>
                        Muhammad Fauzi Ramadhan
                      </span>
                      <span>NISN / NIS</span>
                      <span>:</span>
                      <span>9987654321 / 2345</span>
                      <span>Kelas</span>
                      <span>:</span>
                      <span>VI A (Enam A)</span>
                      <span>Orang Tua</span>
                      <span>:</span>
                      <span>Budi Ramadhan</span>
                    </div>
                    <p style={{ marginBottom: 10 }}>
                      Adalah benar merupakan peserta didik aktif di{" "}
                      {sekolahData.nama || SEKOLAH.nama} pada Tahun Pelajaran
                      2024/2025 dan memenuhi semua persyaratan.
                    </p>
                    <p>
                      Demikian surat keterangan ini dibuat dengan sebenarnya
                      untuk dipergunakan sebagaimana mestinya.
                    </p>
                  </div>

                  <div style={{ marginTop: 28 }}>
                    <TtdStempel
                      ttdUrl={ttdUrl}
                      stempelUrl={stempelUrl}
                      namaKepsek={
                        sekolahData.nama_kepsek || SEKOLAH.nama_kepsek
                      }
                      nipKepsek={sekolahData.nip_kepsek || SEKOLAH.nip_kepsek}
                      kota="Cibadak"
                      tanggal={today}
                    />
                  </div>
                </div>
              </div>

              {/* Footer note */}
              <div className="flex items-center justify-center gap-2 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/40">
                <Info className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[11px] text-muted-foreground">
                  Preview diperbarui otomatis · Upload aset di tab{" "}
                  <strong>Aset Dokumen</strong>
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══ TAB: INFORMASI SEKOLAH ════════════════════════════════════════ */}
        {activeTab === "sekolah" && (
          <motion.div
            key="sekolah"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
              {/* Card header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center">
                    <Building2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    {isLoadingInfo ? (
                      <div className="h-4 w-36 rounded-lg bg-slate-100 dark:bg-zinc-800 animate-pulse" />
                    ) : (
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                        {sekolahData.nama}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      NPSN: {sekolahData.npsn} · {sekolahData.kota}
                    </p>
                  </div>
                </div>

                {/* Edit / save buttons */}
                {!isEditing ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditForm({ ...sekolahData });
                      setIsEditing(true);
                    }}
                    className="h-8 rounded-xl gap-2 text-xs font-medium"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit Data
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/40 text-xs gap-1.5">
                      <Pencil className="h-3 w-3" /> Mode Edit
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isSaving}
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({ ...sekolahData });
                      }}
                      className="h-8 rounded-xl gap-1.5 text-xs"
                    >
                      <X className="h-3.5 w-3.5" /> Batal
                    </Button>
                    <Button
                      size="sm"
                      disabled={isSaving}
                      onClick={handleSaveSekolah}
                      className="h-8 rounded-xl gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      {isSaving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      Simpan
                    </Button>
                  </div>
                )}
              </div>

              {/* Form / View */}
              <div className="p-6">
                <AnimatePresence mode="wait">
                  {isEditing ? (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4"
                    >
                      {SEKOLAH_FIELDS.map((field) => (
                        <div
                          key={field.key}
                          className={field.span ? "sm:col-span-2" : ""}
                        >
                          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-0.5">*</span>
                            )}
                          </Label>
                          <Input
                            value={editForm[field.key] ?? ""}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                [field.key]: e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className="h-9 rounded-xl text-sm bg-slate-50 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 focus-visible:ring-violet-500"
                          />
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="view"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-x-10"
                    >
                      {isLoadingInfo
                        ? Array.from({ length: 8 }).map((_, i) => (
                            <div
                              key={i}
                              className="py-3.5 border-b border-slate-100 dark:border-zinc-800/80 last:border-0 space-y-1.5"
                            >
                              <div className="h-2.5 w-14 rounded-full bg-slate-100 dark:bg-zinc-800 animate-pulse" />
                              <div className="h-4 w-32 rounded-full bg-slate-100 dark:bg-zinc-800 animate-pulse" />
                            </div>
                          ))
                        : SEKOLAH_FIELDS.map((field) =>
                            sekolahData[field.key] ? (
                              <div
                                key={field.key}
                                className={cn(
                                  "flex flex-col gap-1 py-3.5 border-b border-slate-100 dark:border-zinc-800/80 last:border-0",
                                  field.span ? "sm:col-span-2" : "",
                                )}
                              >
                                <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                  {field.label}
                                </span>
                                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                  {sekolahData[field.key] || "—"}
                                </span>
                              </div>
                            ) : null,
                          )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Note */}
              {!isEditing && (
                <div className="mx-6 mb-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-700/50">
                  <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Klik <strong>Edit Data</strong> untuk mengubah informasi.
                    Perubahan disimpan ke tabel{" "}
                    <code className="bg-slate-200 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-[10px] font-mono">
                      sekolah_info
                    </code>{" "}
                    di Supabase secara otomatis.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Quick Link: Manajemen User ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
      >
        <Link href="/pengaturan/users">
          <div className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-violet-300 dark:hover:border-violet-700/60 hover:shadow-sm transition-all group cursor-pointer">
            <div className="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 group-hover:scale-110 transition-transform">
              <Users className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors">
                Manajemen User
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Kelola hak akses dan undang pengguna baru ke sistem arsip
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-300 dark:text-zinc-600 group-hover:text-violet-500 transition-colors shrink-0" />
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
