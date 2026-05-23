"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Images,
  Printer,
  Upload,
  Filter,
  ImageIcon,
  Eye,
  Calendar,
  Tag,
  ArrowRight,
  X,
  CloudUpload,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { usePrint, getPrintCSS } from "@/hooks/use-print";
import { useSearch } from "@/hooks/use-search";
import { SEKOLAH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { db } from "@/lib/supabase";

// ─── Data ─────────────────────────────────────────────────────────────────────

const GRADIENT_COLORS = [
  "from-blue-500 via-blue-600 to-indigo-700",
  "from-amber-400 via-orange-500 to-red-500",
  "from-emerald-400 via-teal-500 to-cyan-600",
  "from-purple-500 via-violet-600 to-pink-600",
  "from-rose-400 via-pink-500 to-fuchsia-600",
  "from-slate-600 via-slate-700 to-zinc-800",
];

type GalleryItem = {
  id: string;
  title: string;
  date: string;
  tags: string[];
  color: string;
  heightClass: string;
  foto_urls?: string[];
};



// ─── Photo Card ───────────────────────────────────────────────────────────────

function PhotoCard({
  item,
  index,
  onView,
  onDelete,
}: {
  item: GalleryItem;
  index: number;
  onView: () => void;
  onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.45,
        delay: index * 0.08,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-md hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-300/60 dark:hover:border-pink-800/60 transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Image area ── */}
      <div
        className={cn(
          "relative w-full bg-linear-to-br overflow-hidden flex items-center justify-center",
          item.color,
          item.heightClass
        )}
      >
        {item.foto_urls?.[0] ? (
          <img src={item.foto_urls[0]} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-16 h-16 text-white/20" />
        )}
        {/* Date badge — top left */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
          <Calendar className="h-3 w-3 opacity-80" />
          {item.date}
        </div>

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 gap-2">
          <motion.div
            animate={{ scale: hovered ? 1.15 : 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <ImageIcon className="h-14 w-14 opacity-40" />
          </motion.div>
          <span className="text-sm font-medium text-white/60">
            Foto Kegiatan
          </span>
        </div>

        {/* Hover overlay — Lihat Foto */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ duration: 0.2, delay: 0.05 }}
              >
                <Button
                  size="sm"
                  onClick={onView}
                  className="bg-white/90 text-slate-800 hover:bg-white shadow-xl font-semibold gap-1.5 rounded-full px-5"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Lihat Foto
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Card body ── */}
      <div className="p-4 flex flex-col gap-3">
        <h3 className="font-semibold text-sm leading-snug text-slate-800 dark:text-slate-100 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors line-clamp-2">
          {item.title}
        </h3>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-slate-400"
            >
              <Tag className="h-2.5 w-2.5 opacity-60" />
              {tag}
            </span>
          ))}
        </div>

        {/* Footer actions */}
        <div className="pt-1 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onView}
            className="flex-1 justify-between text-xs text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/30 rounded-lg h-8 px-2 font-medium"
          >
            Lihat Detail
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Upload Dialog ─────────────────────────────────────────────────────────────

function UploadDialog({ onAdd }: { onAdd: (judul: string, tanggal: string, tags: string[], file: File) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setFileName(dropped.name);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setFileName(selected.name);
    }
  }

  async function handleSubmit() {
    if (!title.trim() || !tanggal.trim()) {
      toast.error("Judul dan tanggal wajib diisi.");
      return;
    }
    if (!file) {
      toast.error("Mohon pilih foto untuk diupload.");
      return;
    }
    
    try {
      setIsUploading(true);
      const parsedTags = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      
      await onAdd(title.trim(), tanggal, parsedTags.length > 0 ? parsedTags : ["#Kegiatan"], file);
      
      toast.success("Dokumentasi berhasil ditambahkan!", {
        description: `"${title.trim()}" telah ditambahkan ke galeri.`,
      });
      setOpen(false);
      handleReset();
    } catch (err: any) {
      toast.error(err.message || "Terjadi kesalahan saat upload.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleReset() {
    setTitle("");
    setTanggal("");
    setTags("");
    setFile(null);
    setFileName(null);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) handleReset();
      }}
    >
      <DialogTrigger
        render={
          <Button className="bg-pink-600 hover:bg-pink-500 text-white font-semibold rounded-xl h-10 px-5 shadow-lg shadow-pink-500/25 transition-all gap-2" />
        }
      >
        <Upload className="h-4 w-4" />
        Upload Foto
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-500/10 flex items-center justify-center shrink-0">
              <ImageIcon className="h-4.5 w-4.5 text-pink-600" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold">
                Upload Dokumentasi
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Tambahkan foto dan informasi kegiatan sekolah ke galeri arsip.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-1">
          {/* Drag & Drop zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={cn(
              "flex flex-col items-center justify-center gap-2.5 border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all duration-200",
              isDragOver
                ? "border-pink-400 bg-pink-50 dark:bg-pink-950/20"
                : "border-slate-200 dark:border-zinc-700 hover:border-pink-300 dark:hover:border-pink-800 hover:bg-pink-50/50 dark:hover:bg-pink-950/10",
            )}
          >
            <div
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                isDragOver
                  ? "bg-pink-100 dark:bg-pink-900/30"
                  : "bg-slate-100 dark:bg-zinc-800",
              )}
            >
              <CloudUpload
                className={cn(
                  "h-6 w-6 transition-colors",
                  isDragOver ? "text-pink-600" : "text-slate-400",
                )}
              />
            </div>
            {fileName ? (
              <div className="flex items-center gap-2 text-sm text-pink-600 dark:text-pink-400 font-medium">
                <ImageIcon className="h-4 w-4" />
                {fileName}
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Seret &amp; lepas foto di sini
                </p>
                <p className="text-xs text-muted-foreground">
                  atau klik untuk pilih file
                </p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label
              htmlFor="dok-title"
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide"
            >
              Judul Kegiatan
            </Label>
            <Input
              id="dok-title"
              placeholder="cth: Upacara HUT RI ke-80"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl focus-visible:ring-pink-500"
            />
          </div>

          {/* Tanggal */}
          <div className="space-y-1.5">
            <Label
              htmlFor="dok-tanggal"
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide"
            >
              Tanggal Pelaksanaan
            </Label>
            <Input
              id="dok-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="rounded-xl focus-visible:ring-pink-500"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label
              htmlFor="dok-tags"
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide"
            >
              Tags (pisahkan dengan koma)
            </Label>
            <Input
              id="dok-tags"
              placeholder="#Upacara, #Nasional, #2025"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="rounded-xl focus-visible:ring-pink-500"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={isUploading}
            className="bg-pink-600 hover:bg-pink-500 text-white font-semibold rounded-xl gap-2 min-w-[150px]"
          >
            {isUploading ? (
              <span className="flex items-center gap-2">Memproses...</span>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload Sekarang
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Print Area ────────────────────────────────────────────────────────────────

function PrintArea({
  items,
  printClass,
}: {
  items: GalleryItem[];
  printClass: string;
}) {
  return (
    <div id="print-dokumentasi" className={printClass}>
      <div className="text-center mb-8 border-b-2 border-black pb-4">
        <h1 className="text-2xl font-bold uppercase">
          Laporan Dokumentasi Kegiatan Sekolah
        </h1>
        <h2 className="text-xl font-bold">{SEKOLAH.nama}</h2>
        <p className="text-sm mt-1">
          Dokumen Bukti Fisik Akreditasi &amp; Laporan BOS
        </p>
        <p className="text-xs text-gray-600 mt-0.5">
          Dicetak:{" "}
          {new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {items.slice(0, 4).map((item) => (
          <div key={item.id} className="border-2 border-black rounded p-4">
            <div className="w-full aspect-video border border-dashed border-gray-400 mb-3 flex flex-col items-center justify-center bg-gray-50">
              <ImageIcon className="h-12 w-12 text-gray-300" />
              <span className="text-gray-400 text-sm font-medium mt-1">
                [ Foto Dilampirkan ]
              </span>
            </div>
            <div className="text-center">
              <p className="font-bold text-base leading-snug">{item.title}</p>
              <p className="text-sm mt-1">Tanggal: {item.date}</p>
              <p className="text-xs text-gray-500 mt-1">
                {item.tags.join("  ")}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 flex justify-between px-10">
        <div className="text-center w-56">
          <p>Mengetahui,</p>
          <p className="font-bold">Kepala Sekolah</p>
          <div className="my-12" />
          <p className="font-bold underline">{SEKOLAH.nama_kepsek}</p>
          <p className="text-sm">NIP. {SEKOLAH.nip_kepsek}</p>
        </div>
        <div className="text-center w-56">
          <p>
            Cibadak,{" "}
            {new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}
          </p>
          <p className="font-bold">Operator Sekolah</p>
          <div className="my-12" />
          <p className="font-bold underline">Admin Arsip Enterprise</p>
          <p className="text-sm">Operator Arsip Digital</p>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DokumentasiPage() {
  const { handlePrint, printClass } = usePrint();

  // ── State ──
  const [galleryData, setGalleryData] = useState<GalleryItem[]>([]);
  const [viewItem, setViewItem] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── Fetch ──
  const fetchGallery = async () => {
    setIsLoading(true);
    const { data, error } = await db()
      .from("dokumentasi_kegiatan")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      const dummyHeights = ["h-48", "h-64", "h-72", "h-80", "h-96"];
      setGalleryData(
        data.map((d: any) => {
          const randomHeight = dummyHeights[Math.floor(Math.random() * dummyHeights.length)];
          return {
            id: d.id,
            title: d.judul,
            date: new Date(d.tanggal_kegiatan).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            tags: d.tags || [],
            color:
              d.color_gradient ||
              GRADIENT_COLORS[Math.floor(Math.random() * GRADIENT_COLORS.length)],
            heightClass: randomHeight,
            foto_urls: d.thumbnail_url ? [d.thumbnail_url] : (d.foto_urls || []),
          };
        }),
      );
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  // ── Search ──
  const { searchTerm, setSearchTerm, filtered, noResults, isEmpty } = useSearch(
    galleryData as unknown as { [key: string]: unknown }[],
    ["title", "date"],
  );
  const displayItems = filtered as unknown as GalleryItem[];

  // ── Handlers ──
  const handleAddItem = async (judul: string, tanggal: string, tags: string[], file: File) => {
    // 1. Upload ke Google Drive
    const formData = new FormData();
    formData.append("file", file);
    formData.append("modul", "dokumentasi");
    formData.append("kodeAgenda", `DOK-${Date.now()}`);
    formData.append("perihal", judul);
    formData.append("namaKegiatan", judul);

    let res;
    try {
      res = await fetch("/api/gdrive", { method: "POST", body: formData });
    } catch (e) {
      throw new Error("Koneksi terputus saat upload ke server.");
    }
    
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Server gagal merespons upload (${res.status}): ${errText.substring(0, 50)}`);
    }
    const result = await res.json();
    if (!result.success || !result.viewUrl) throw new Error(result.error || "Gagal mengupload foto ke Drive.");

    // Convert view link to direct link
    let directUrl = result.viewUrl;
    let thumbnailUrl = null;
    if (directUrl.includes("drive.google.com/file/d/")) {
       const fileId = directUrl.split("/d/")[1].split("/")[0];
       directUrl = `https://drive.google.com/uc?export=view&id=${fileId}`;
       thumbnailUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`;
    } else {
       thumbnailUrl = directUrl; // fallback
    }

    // 2. Simpan ke Supabase
    const color_gradient = GRADIENT_COLORS[Math.floor(Math.random() * GRADIENT_COLORS.length)];
    const { data, error } = await db().from("dokumentasi_kegiatan").insert({
      judul,
      tanggal_kegiatan: tanggal,
      tags,
      foto_urls: [directUrl],
      thumbnail_url: thumbnailUrl,
      color_gradient,
    }).select().single();
    
    if (error) {
      throw new Error("Gagal menyimpan data dokumentasi ke database.");
    }
    
    const dummyHeights = ["h-48", "h-64", "h-72", "h-80", "h-96"];
    const randomHeight = dummyHeights[Math.floor(Math.random() * dummyHeights.length)];

    if (data) {
      setGalleryData((prev) => [{
        id: data.id,
        title: data.judul,
        date: new Date(data.tanggal_kegiatan).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        tags: data.tags || [],
        color: data.color_gradient || color_gradient,
        heightClass: randomHeight,
        foto_urls: [thumbnailUrl || directUrl],
      }, ...prev]);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const { error } = await db().from("dokumentasi_kegiatan").delete().eq("id", deleteTarget.id);
    if (error) {
      toast.error(`Gagal menghapus: ${error.message || error.details || "Akses Ditolak (RLS)"}`);
      return;
    }
    setGalleryData((prev) => prev.filter((g) => g.id !== deleteTarget.id));
    toast.success(`"${deleteTarget.title}" berhasil dihapus dari galeri.`);
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-7 max-w-7xl mx-auto w-full pb-12">
      {/* Print CSS */}
      <style
        dangerouslySetInnerHTML={{
          __html: getPrintCSS("print-dokumentasi", "A4 landscape"),
        }}
      />

      {/* ── Header ── */}
      <PageHeader
        title="Galeri Dokumentasi"
        description="Arsip visual kegiatan sekolah untuk bukti fisik akreditasi."
        icon={<Images className="h-6 w-6" />}
        iconBg="bg-pink-500/10"
        iconColor="text-pink-600"
        actions={
          <>
            <Button
              onClick={handlePrint}
              variant="outline"
              className="border-pink-200 dark:border-pink-900/50 text-pink-700 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/30 rounded-xl h-10 px-5 font-medium gap-2 transition-all"
            >
              <Printer className="h-4 w-4" />
              Cetak Laporan
            </Button>
            <UploadDialog onAdd={handleAddItem} />
          </>
        }
      />

      {/* ── Search + Filter ── */}
      <SearchFilterBar
        placeholder="Cari judul kegiatan atau tanggal..."
        value={searchTerm}
        onChange={setSearchTerm}
        accentColor="focus-visible:ring-pink-500"
        rightSlot={
          <Button
            variant="outline"
            className="h-11 rounded-xl border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 gap-2 text-sm font-medium hover:border-pink-300 dark:hover:border-pink-800 hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
          >
            <Filter className="h-4 w-4" />
            Filter Kategori
          </Button>
        }
      />

      {/* ── Gallery Grid ── */}
      {noResults ? (
        <EmptyState
          icon={<Search className="h-9 w-9" />}
          title="Tidak ada hasil ditemukan"
          description={`Tidak ada dokumentasi yang cocok dengan pencarian "${searchTerm}". Coba kata kunci lain.`}
          action={
            <Button
              variant="outline"
              onClick={() => setSearchTerm("")}
              className="gap-2 rounded-xl border-pink-200 text-pink-600 hover:bg-pink-50"
            >
              <X className="h-4 w-4" />
              Hapus Pencarian
            </Button>
          }
        />
      ) : isEmpty ? (
        <EmptyState
          icon={<Images className="h-9 w-9" />}
          title="Galeri masih kosong"
          description="Belum ada dokumentasi kegiatan. Upload foto pertama untuk memulai."
          action={null}
        />
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {displayItems.map((item, index) => (
            <div key={item.id} className="break-inside-avoid">
              <PhotoCard
                item={item}
                index={index}
                onView={() => setViewItem(item)}
                onDelete={() => setDeleteTarget(item)}
              />
            </div>
          ))}
        </div>
      )}

      {/* ── Print Area (hidden on screen) ── */}
      <PrintArea
        items={displayItems.length > 0 ? displayItems : galleryData}
        printClass={printClass}
      />

      {/* ── Detail / View Dialog ── */}
      <Dialog
        open={!!viewItem}
        onOpenChange={(open) => {
          if (!open) setViewItem(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Detail Dokumentasi
            </DialogTitle>
            <DialogDescription className="text-xs mt-0.5">
              Informasi lengkap kegiatan yang dipilih.
            </DialogDescription>
          </DialogHeader>

          {viewItem && (
            <div className="space-y-4 mt-1">
              {/* Gradient preview / Image */}
              <div
                className={cn(
                  "aspect-video rounded-xl bg-linear-to-br flex flex-col items-center justify-center gap-2 overflow-hidden",
                  viewItem.color,
                )}
              >
                {(viewItem as any).foto_urls?.[0] ? (
                  <img src={(viewItem as any).foto_urls[0]} alt={viewItem.title} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon className="h-16 w-16 text-white/30" />
                    <span className="text-white/50 text-sm font-medium">Foto Kegiatan</span>
                  </>
                )}
              </div>

              {/* Info */}
              <div className="rounded-xl border border-slate-100 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800 overflow-hidden">
                <div className="flex items-start gap-3 px-4 py-3">
                  <span className="text-xs text-muted-foreground w-20 shrink-0 pt-0.5">
                    Judul
                  </span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1 leading-snug">
                    {viewItem.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="text-xs text-muted-foreground w-20 shrink-0">
                    Tanggal
                  </span>
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {viewItem.date}
                  </span>
                </div>
                <div className="flex items-start gap-3 px-4 py-3">
                  <span className="text-xs text-muted-foreground w-20 shrink-0 pt-0.5">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5 flex-1">
                    {viewItem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-pink-50 dark:bg-pink-950/30 text-pink-600 dark:text-pink-400 border border-pink-100 dark:border-pink-900/50"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between gap-2 pt-1 border-t border-slate-100 dark:border-zinc-800">
                <Button
                  variant="ghost"
                  onClick={() => {
                    const target = viewItem;
                    setViewItem(null);
                    setDeleteTarget(target);
                  }}
                  className="rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 gap-2 text-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </Button>
                <Button
                  onClick={() => setViewItem(null)}
                  className="rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-sm"
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Confirm Delete Dialog ── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Dokumentasi?"
        description="Kegiatan ini akan dihapus permanen dari galeri. Tindakan ini tidak dapat dibatalkan."
        itemName={deleteTarget?.title}
        confirmLabel="Hapus Permanen"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
