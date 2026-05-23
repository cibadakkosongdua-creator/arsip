"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  FolderOpen,
  Folder,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileDown,
  Clock,
  FileText,
  ChevronRight,
  Printer,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { CetakLabelQr } from "@/components/dashboard/cetak-label-qr";
import { useSearch } from "@/hooks/use-search";
import { KODE_KLASIFIKASI } from "@/lib/constants";
import { db } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

type FileItem = {
  id: string | number;
  jenis: "Masuk" | "Keluar";
  folderId: string;
  nomor: string;
  perihal: string;
  tanggal: string;
  size: string;
};

type FolderItem = {
  kode: string;
  label: string;
  desc: string;
  color: string;
};

// ─── Color config ─────────────────────────────────────────────────────────────
// Maps KODE_KLASIFIKASI color names → Tailwind class sets.

const COLOR_CFG: Record<
  string,
  {
    folder: string;
    text: string;
    activeBg: string;
    border: string;
    chip: string;
    headerBg: string;
  }
> = {
  slate: {
    folder: "text-slate-500",
    text: "text-slate-700 dark:text-slate-200",
    activeBg: "bg-slate-100 dark:bg-zinc-800",
    border: "border-slate-200 dark:border-zinc-700/50",
    chip: "bg-slate-200 text-slate-700 dark:bg-zinc-700 dark:text-slate-300",
    headerBg: "bg-slate-50 dark:bg-zinc-900/60",
  },
  blue: {
    folder: "text-blue-500",
    text: "text-blue-700 dark:text-blue-300",
    activeBg: "bg-blue-50 dark:bg-blue-950/50",
    border: "border-blue-200 dark:border-blue-900/50",
    chip: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    headerBg: "bg-blue-50/60 dark:bg-blue-950/25",
  },
  emerald: {
    folder: "text-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
    activeBg: "bg-emerald-50 dark:bg-emerald-950/50",
    border: "border-emerald-200 dark:border-emerald-900/50",
    chip: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    headerBg: "bg-emerald-50/60 dark:bg-emerald-950/25",
  },
  amber: {
    folder: "text-amber-500",
    text: "text-amber-700 dark:text-amber-300",
    activeBg: "bg-amber-50 dark:bg-amber-950/50",
    border: "border-amber-200 dark:border-amber-900/50",
    chip: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    headerBg: "bg-amber-50/60 dark:bg-amber-950/25",
  },
};

// "Semua Berkas" pseudo-folder
const ALL_FOLDER: FolderItem = {
  kode: "ALL",
  label: "Semua Berkas",
  desc: "Tampilkan seluruh arsip klasifikasi",
  color: "slate",
};

// ─── Helper ───────────────────────────────────────────────────────────────────

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function KlasifikasiPage() {
  const [activeFolder, setActiveFolder] = useState("ALL");
  const [data, setData] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPrintQrOpen, setIsPrintQrOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const [smRes, skRes] = await Promise.all([
        db().from("surat_masuk").select("id, nomor_surat, perihal, tanggal_terima, kode_klasifikasi"),
        db().from("surat_keluar").select("id, nomor_surat, perihal, tanggal_surat, kode_klasifikasi"),
      ]);

      const items: FileItem[] = [];
      if (smRes.data) {
        smRes.data.forEach((r: any) => {
          items.push({
            id: r.id,
            jenis: "Masuk",
            folderId: r.kode_klasifikasi || "005",
            nomor: r.nomor_surat,
            perihal: r.perihal,
            tanggal: r.tanggal_terima || new Date().toISOString(),
            size: "1.2 MB",
          });
        });
      }
      if (skRes.data) {
        skRes.data.forEach((r: any) => {
          items.push({
            id: `SK-${r.id}`, // Prefix to avoid duplicate IDs in mapping
            jenis: "Keluar",
            folderId: r.kode_klasifikasi || "005",
            nomor: r.nomor_surat,
            perihal: r.perihal,
            tanggal: r.tanggal_surat || new Date().toISOString(),
            size: "850 KB",
          });
        });
      }
      
      setData(items.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()));
      setIsLoading(false);
    }
    loadData();
  }, []);

  // Combine ALL + KODE_KLASIFIKASI
  const allFolders: FolderItem[] = [ALL_FOLDER, ...KODE_KLASIFIKASI];

  // File count per folder
  const getCount = (folderId: string) =>
    folderId === "ALL"
      ? data.length
      : data.filter((f) => f.folderId === folderId).length;

  // Pre-filter by folder before search
  const folderFiltered = useMemo(
    () =>
      activeFolder === "ALL"
        ? data
        : data.filter((f) => f.folderId === activeFolder),
    [activeFolder, data],
  );

  const { searchTerm, setSearchTerm, filtered, noResults } = useSearch(
    folderFiltered,
    ["nomor", "perihal"],
  );

  // Active folder metadata
  const activeKode: FolderItem =
    activeFolder === "ALL"
      ? ALL_FOLDER
      : ((KODE_KLASIFIKASI.find(
          (k) => k.kode === activeFolder,
        ) as FolderItem) ?? ALL_FOLDER);

  const colorCfg = COLOR_CFG[activeKode.color] ?? COLOR_CFG.slate;

  const switchFolder = (kode: string) => {
    setActiveFolder(kode);
    setSearchTerm("");
  };

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto w-full pb-6">
      {/* ── Page Header ─────────────────────────────────────────────────────── */}
      <PageHeader
        title="Digital Filing Plan"
        description="Sistem klasifikasi berkas standar ANRI"
        icon={<FolderOpen className="h-6 w-6" />}
        iconBg="bg-slate-500/10"
        iconColor="text-slate-600"
      />

      {/* ── Two-panel layout ────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row gap-4 md:h-[calc(100vh-10rem)]">
        {/* ── MOBILE: Horizontal scroll strip ─────────────────────────────── */}
        <div className="md:hidden flex overflow-x-auto gap-2 pb-1 -mx-1 px-1 shrink-0 snap-x">
          {allFolders.map((folder) => {
            const isActive = activeFolder === folder.kode;
            const cfg = COLOR_CFG[folder.color] ?? COLOR_CFG.slate;
            return (
              <button
                key={folder.kode}
                onClick={() => switchFolder(folder.kode)}
                className={[
                  "shrink-0 snap-start flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border",
                  isActive
                    ? `${cfg.activeBg} ${cfg.text} ${cfg.border} shadow-sm`
                    : "bg-white dark:bg-zinc-900 text-slate-500 dark:text-slate-400 border-slate-200/70 dark:border-zinc-700/50 hover:bg-slate-50 dark:hover:bg-zinc-800",
                ].join(" ")}
              >
                {isActive ? (
                  <FolderOpen className={`h-4 w-4 ${cfg.folder}`} />
                ) : (
                  <Folder className="h-4 w-4 text-slate-400" />
                )}
                <span>{folder.kode === "ALL" ? "Semua" : folder.kode}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-md font-bold ${
                    isActive
                      ? cfg.chip
                      : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-slate-400"
                  }`}
                >
                  {getCount(folder.kode)}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── DESKTOP: Left sidebar ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="hidden md:flex flex-col w-72 shrink-0 h-full"
        >
          <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl flex-1 flex flex-col overflow-hidden">
            {/* Sidebar header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800/60 shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Struktur Klasifikasi ANRI
              </p>
            </div>

            {/* Folder list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {allFolders.map((folder) => {
                const isActive = activeFolder === folder.kode;
                const cfg = COLOR_CFG[folder.color] ?? COLOR_CFG.slate;
                const count = getCount(folder.kode);

                return (
                  <button
                    key={folder.kode}
                    onClick={() => switchFolder(folder.kode)}
                    className={[
                      "w-full text-left flex items-center gap-3 px-3 py-3 rounded-xl transition-all border",
                      isActive
                        ? `${cfg.activeBg} ${cfg.border} shadow-sm`
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-zinc-800/50",
                    ].join(" ")}
                  >
                    {/* Folder icon */}
                    <div
                      className={`shrink-0 ${isActive ? cfg.folder : "text-slate-400"}`}
                    >
                      {isActive ? (
                        <FolderOpen className="h-5 w-5" />
                      ) : (
                        <Folder className="h-5 w-5" />
                      )}
                    </div>

                    {/* Label + desc */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isActive
                            ? cfg.text
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {folder.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {folder.desc}
                      </p>
                    </div>

                    {/* Count + chevron */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          isActive
                            ? cfg.chip
                            : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {count}
                      </span>
                      {isActive && (
                        <ChevronRight
                          className={`h-4 w-4 ${cfg.folder} shrink-0`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </motion.div>

        {/* ── Right panel: file explorer ───────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="flex-1 flex flex-col min-h-0 min-w-0"
        >
          <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl flex-1 flex flex-col overflow-hidden">
            {/* Folder header + search */}
            <div
              className={`px-5 pt-5 pb-4 border-b border-slate-100 dark:border-zinc-800/50 shrink-0 ${colorCfg.headerBg} space-y-4`}
            >
              <div className="flex items-center gap-4">
                <motion.div
                  key={activeFolder}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${colorCfg.activeBg} ${colorCfg.folder}`}
                >
                  <FolderOpen className="h-6 w-6" />
                </motion.div>
                <div className="min-w-0">
                  <motion.h2
                    key={activeFolder + "-title"}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`text-lg font-bold truncate ${colorCfg.text}`}
                  >
                    {activeKode.label}
                  </motion.h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {filtered.length} berkas dalam direktori ini
                  </p>
                </div>

                {/* Print Label QR Button */}
                {activeFolder !== "ALL" && (
                  <Button
                    onClick={() => setIsPrintQrOpen(true)}
                    variant="outline"
                    className={`ml-auto shrink-0 gap-2 ${colorCfg.text} ${colorCfg.border} bg-white dark:bg-zinc-900 shadow-sm`}
                  >
                    <Printer className="h-4 w-4" />
                    <span className="hidden sm:inline">Cetak Stiker Map</span>
                  </Button>
                )}
              </div>

              {/* SearchFilterBar inside the right panel */}
              <SearchFilterBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Cari berkas dalam folder ini..."
                accentColor="focus-visible:ring-slate-500"
              />
            </div>

            {/* File grid */}
            <div className="flex-1 overflow-y-auto p-4">
              {noResults ? (
                <EmptyState
                  icon={<FolderOpen className="h-10 w-10" />}
                  title="Tidak ada berkas ditemukan"
                  description={
                    searchTerm
                      ? `Tidak ada berkas yang cocok dengan "${searchTerm}" di folder ini.`
                      : "Folder ini belum memiliki berkas."
                  }
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {filtered.map((file, idx) => (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.25 }}
                      onClick={() => toast.info(`Membuka ${file.perihal}...`)}
                      className="group relative flex flex-col gap-3 p-4 rounded-xl border border-slate-100 dark:border-zinc-800/70 hover:border-slate-300/80 dark:hover:border-zinc-600/60 bg-white dark:bg-zinc-900/50 hover:shadow-md transition-all cursor-pointer"
                    >
                      {/* Top row: type icon + nomor badge + download button */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {/* Surat direction icon */}
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              file.jenis === "Masuk"
                                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
                                : "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400"
                            }`}
                          >
                            {file.jenis === "Masuk" ? (
                              <ArrowDownToLine className="h-4 w-4" />
                            ) : (
                              <ArrowUpFromLine className="h-4 w-4" />
                            )}
                          </div>

                          {/* Nomor badge */}
                          <Badge
                            variant="outline"
                            className="font-mono text-xs border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-slate-300 max-w-50 truncate"
                          >
                            {file.nomor}
                          </Badge>
                        </div>

                        {/* Download button — visible on hover */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                          onClick={(e) => {
                            e.stopPropagation();
                            toast.success(`Mengunduh ${file.nomor}...`);
                          }}
                          title="Unduh berkas"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      {/* Main content */}
                      <div className="flex items-start gap-3">
                        <FileText className="h-8 w-8 text-slate-200 dark:text-zinc-700 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 line-clamp-2 leading-snug mb-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                            {file.perihal}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400">
                            <span className="flex items-center gap-1 font-medium">
                              <Clock className="h-3.5 w-3.5" />
                              {fmtDate(file.tanggal)}
                            </span>
                            <span className="font-medium">{file.size}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                file.jenis === "Masuk"
                                  ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                                  : "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                              }`}
                            >
                              Surat {file.jenis}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Cetak Label QR Dialog */}
      {activeFolder !== "ALL" && (
        <CetakLabelQr
          open={isPrintQrOpen}
          onOpenChange={setIsPrintQrOpen}
          folderKode={activeKode.kode}
          folderLabel={activeKode.label}
        />
      )}
    </div>
  );
}
