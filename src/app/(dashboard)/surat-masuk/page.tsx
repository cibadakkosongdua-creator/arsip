"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Mail,
  Printer,
  Plus,
  Filter,
  FileDown,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  FileText,
  FileImage,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  Search,
  GitBranch,
  CheckCircle2,
  Clock,
  Inbox,
  Camera,
  Activity,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { WebcamScanner } from "@/components/dashboard/webcam-scanner";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { PdfPreviewModal } from "@/components/shared/pdf-preview-modal";
import { TimelineJejak } from "@/components/dashboard/timeline-jejak";
import Tesseract from "tesseract.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useConfetti } from "@/hooks/use-confetti";
import { SEKOLAH, formatTanggalID, makeLocalId } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { exportToExcel, EXPORT_CONFIG } from "@/lib/export";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { db } from "@/lib/supabase";
import { SkeletonTable } from "@/components/shared/skeleton-table";
import { KanbanBoard } from "@/components/dashboard/kanban-board";
import { LayoutList, Columns } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

type SuratMasukItem = {
  _dbId: string;
  id: string;
  nomor: string;
  perihal: string;
  asal: string;
  tanggal: string;
  status: "Baru" | "Diproses" | "Selesai";
  prioritas: "Tinggi" | "Normal";
  fileType: "pdf" | "image";
  catatan?: string;
};

type FormState = {
  nomor: string;
  asal: string;
  perihal: string;
  tanggal: string;
  prioritas: "Tinggi" | "Normal";
};

// ─── Row mapper (DB → local type) ──────────────────────────────────────────────

const mapRow = (row: Record<string, unknown>): SuratMasukItem => ({
  _dbId: row.id as string,
  id: (row.kode_agenda as string) ?? makeLocalId("SM"),
  nomor: row.nomor_surat as string,
  perihal: row.perihal as string,
  asal: row.asal_surat as string,
  tanggal: (row.tanggal_terima as string) ?? "",
  status: row.status as "Baru" | "Diproses" | "Selesai",
  prioritas: row.prioritas as "Tinggi" | "Normal",
  fileType: (row.file_type as "pdf" | "image") ?? "pdf",
  catatan: (row.catatan as string) ?? "",
});

// ─── Constants ─────────────────────────────────────────────────────────────────

const INITIAL_FORM: FormState = {
  nomor: "",
  asal: "",
  perihal: "",
  tanggal: "",
  prioritas: "Normal",
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Returns true if nomor already exists in data, optionally excluding one _dbId (for edit). */
const checkDuplicate = (
  nomor: string,
  data: SuratMasukItem[],
  excludeDbId?: string,
): boolean =>
  data.some(
    (d) =>
      d.nomor.toLowerCase() === nomor.toLowerCase() && d._dbId !== excludeDbId,
  );

// ─── Page Component ─────────────────────────────────────────────────────────────

export default function SuratMasukPage() {
  // ─── Core Data ──────────────────────────────────────────────────────────────
  const { fire: fireConfetti } = useConfetti();
  const [data, setData] = useState<SuratMasukItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");

  useEffect(() => {
    fetchData();

    // Subscribe to realtime changes
    const channel = db()
      .channel('surat-masuk-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'surat_masuk' },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            toast.info(`🔔 Live: Surat Masuk baru (${payload.new.nomor_surat}) ditambahkan!`);
          } else if (payload.eventType === 'UPDATE') {
            // Don't spam toasts on drag & drop, but update UI
          }
          fetchData();
        }
      )
      .subscribe();

    return () => {
      db().removeChannel(channel);
    };
  }, []);

  async function fetchData() {
    setIsLoading(true);
    
    const { data: rows, error } = await db()
      .from("surat_masuk")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Gagal memuat data: " + error.message);
    else setData((rows ?? []).map(mapRow));
    setIsLoading(false);
  }

  // ─── Search (reactive — reads live `data`) ──────────────────────────────────
  const { searchTerm, setSearchTerm, filtered, noResults } = useSearch(
    data,
    ["nomor", "perihal", "asal"],
  );
  const filteredData = filtered;

  // ─── Export PDF (Buku Agenda) ───────────────────────────────────────────────
  const handleExportPDF = () => {
    const doc = new jsPDF("l", "pt", "a4");
    
    // Header
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`BUKU AGENDA SURAT MASUK`, doc.internal.pageSize.width / 2, 40, { align: "center" });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`${SEKOLAH.nama}`, doc.internal.pageSize.width / 2, 55, { align: "center" });
    
    // AutoTable
    const tableData = filteredData.map((item, i) => [
      i + 1,
      item.nomor,
      item.tanggal ? formatTanggalID(item.tanggal) : "-",
      item.asal,
      item.perihal,
      item.status,
    ]);

    autoTable(doc, {
      startY: 75,
      head: [["No", "Nomor Surat", "Tanggal Terima", "Asal Surat", "Perihal", "Status"]],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [16, 185, 129] }, // Emerald 500
      styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: {
        0: { cellWidth: 30, halign: "center" },
        1: { cellWidth: 120 },
        2: { cellWidth: 80 },
        3: { cellWidth: 150 },
        4: { cellWidth: 300 },
        5: { cellWidth: 60, halign: "center" }
      }
    });

    doc.save(`Buku_Agenda_Surat_Masuk_${new Date().getTime()}.pdf`);
    toast.success("Buku Agenda PDF berhasil diunduh!");
  };

  // ─── Add / Edit Dialog State ────────────────────────────────────────────────
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [editItem, setEditItem] = useState<SuratMasukItem | null>(null);
  
  // ─── Webcam Scanner State ──────────────────────────────────────────────────
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);

  // ─── Document Preview State ───
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>("");

  // ─── Modal & Action State ───────────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState<SuratMasukItem | null>(null);
  const [timelineTarget, setTimelineTarget] = useState<SuratMasukItem | null>(null);

  // ─── Document Viewer State ──────────────────────────────────────────────────
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [activeDoc, setActiveDoc] = useState<SuratMasukItem | null>(null);

  // ─── Disposisi Dialog State ─────────────────────────────────────────────────
  const [disposisiTarget, setDisposisiTarget] = useState<SuratMasukItem | null>(
    null,
  );
  const [disposisiStatus, setDisposisiStatus] = useState<
    "Diproses" | "Selesai"
  >("Diproses");
  const [disposisiCatatan, setDisposisiCatatan] = useState("");

  // ─── Derived: Duplicate Check ───────────────────────────────────────────────
  const isDuplicate =
    form.nomor.trim() !== "" &&
    checkDuplicate(form.nomor, data, editItem?._dbId ?? undefined);

  // ─── Helpers ────────────────────────────────────────────────────────────────

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditItem(null);
    setScannedImage(null);
  };

  const openAddDialog = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditDialog = (item: SuratMasukItem) => {
    setEditItem(item);
    setForm({
      nomor: item.nomor,
      asal: item.asal,
      perihal: item.perihal,
      tanggal: item.tanggal,
      prioritas: item.prioritas,
    });
    setIsFormOpen(true);
  };

  const openViewer = (item: SuratMasukItem) => {
    // setActiveDoc(item);
    // setIsViewerOpen(true);
    
    // In production, this would be item.fileUrl from Supabase storage
    setPreviewUrl("https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf");
    setPreviewTitle(`Surat: ${item.nomor} - ${item.perihal}`);
  };

  const openDisposisi = (item: SuratMasukItem) => {
    setDisposisiTarget(item);
    setDisposisiStatus(item.status === "Selesai" ? "Selesai" : "Diproses");
    setDisposisiCatatan(item.catatan ?? "");
  };

  // ─── CRUD Handlers ──────────────────────────────────────────────────────────

  const processOCR = async (imageSrc: string | File) => {
    setIsOcrProcessing(true);
    const toastId = toast.loading("AI OCR memindai dokumen... Mohon tunggu.");
    try {
      // In production, we'd use a more robust language pack or custom trained data
      const { data: { text } } = await Tesseract.recognize(imageSrc, 'ind');
      
      const nomorMatch = text.match(/Nomor\s*:\s*([^\n]+)/i) || text.match(/No\.\s*:\s*([^\n]+)/i);
      const perihalMatch = text.match(/Perihal\s*:\s*([^\n]+)/i) || text.match(/Hal\s*:\s*([^\n]+)/i);
      
      let foundSomething = false;
      setForm(prev => {
        const next = { ...prev };
        if (nomorMatch) {
          next.nomor = nomorMatch[1].trim();
          foundSomething = true;
        }
        if (perihalMatch) {
          next.perihal = perihalMatch[1].trim();
          foundSomething = true;
        }
        return next;
      });

      if (foundSomething) {
        toast.success("Beberapa data berhasil diisi otomatis oleh AI (OCR)!", { id: toastId });
      } else {
        toast.info("Dokumen terbaca, tapi format Nomor/Perihal tidak dikenali.", { id: toastId });
      }
    } catch (error) {
      toast.error("Gagal menjalankan AI OCR.", { id: toastId });
    } finally {
      setIsOcrProcessing(false);
    }
  };

  const handleAdd = async (f: FormState) => {
    if (!f.nomor || !f.asal || !f.perihal || !f.tanggal) {
      toast.error("Harap lengkapi semua field yang wajib diisi.");
      return;
    }
    
    const { data: row, error } = await db()
      .from("surat_masuk")
      .insert({
        nomor_surat: f.nomor.trim(),
        perihal: f.perihal.trim(),
        asal_surat: f.asal.trim(),
        tanggal_surat: f.tanggal,
        tanggal_terima: f.tanggal,
        status: "Baru",
        prioritas: f.prioritas,
        kode_klasifikasi: "005",
        file_type: "pdf",
        kode_agenda: makeLocalId("SM"),
      })
      .select()
      .single();
    if (error) {
      toast.error("Gagal menyimpan: " + error.message);
      return;
    }
    setData((prev) => [mapRow(row), ...prev]);
    setIsFormOpen(false);
    resetForm();
    toast.success("Surat berhasil dicatat!", { description: f.nomor });
    fireConfetti("success");
  };

  const handleEdit = async (f: FormState) => {
    if (!editItem) return;
    
    const { data: row, error } = await db()
      .from("surat_masuk")
      .update({
        nomor_surat: f.nomor.trim(),
        perihal: f.perihal.trim(),
        asal_surat: f.asal.trim(),
        tanggal_terima: f.tanggal,
        prioritas: f.prioritas,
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
    setIsFormOpen(false);
    resetForm();
    toast.success("Data surat diperbarui!");
    fireConfetti("minimal");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    
    const { error } = await db()
      .from("surat_masuk")
      .delete()
      .eq("id", deleteTarget._dbId);
    if (error) {
      toast.error("Gagal menghapus: " + error.message);
      return;
    }
    setData((prev) => prev.filter((i) => i._dbId !== deleteTarget._dbId));
    setDeleteTarget(null);
    toast.success("Surat berhasil dihapus.");
  };

  const handleDisposisi = async (
    item: SuratMasukItem,
    newStatus: "Diproses" | "Selesai",
    catatan: string,
  ) => {
    
    const { data: row, error } = await db()
      .from("surat_masuk")
      .update({
        status: newStatus,
        catatan: catatan || null,
        disposisi_kepada: catatan || null,
      })
      .eq("id", item._dbId)
      .select()
      .single();
    if (error) {
      toast.error("Gagal mendisposisi: " + error.message);
      return;
    }
    setData((prev) =>
      prev.map((i) => (i._dbId === item._dbId ? mapRow(row) : i)),
    );
    setDisposisiTarget(null);
    setDisposisiCatatan("");
    toast.success(`Surat didisposisi: ${newStatus}`);
  };

  const handleFormSubmit = async () => {
    if (editItem) {
      await handleEdit(form);
    } else {
      await handleAdd(form);
    }
  };

  // ─── Export ────────────────────────────────────────────────────────────────

  const handleExport = async () => {
    try {
      await exportToExcel(
        filteredData.map((item) => ({
          id: item.id,
          nomor: item.nomor,
          asal: item.asal,
          perihal: item.perihal,
          tanggal: item.tanggal,
          status: item.status,
          prioritas: item.prioritas,
        })),
        EXPORT_CONFIG.suratMasuk,
        "Buku_Agenda_Surat_Masuk",
      );
      toast.success("Data berhasil diekspor ke Excel!");
    } catch {
      toast.error("Export gagal. Install: npm install xlsx");
    }
  };

  // ─── Stats ─────────────────────────────────────────────────────────────────

  const stats = [
    {
      label: "Total Surat",
      value: data.length,
      color: "text-slate-700 dark:text-slate-200",
      icon: (
        <Inbox className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
      ),
    },
    {
      label: "Baru",
      value: data.filter((s) => s.status === "Baru").length,
      color: "text-blue-600 dark:text-blue-400",
      icon: <Mail className="h-4 w-4 text-blue-400 shrink-0" />,
    },
    {
      label: "Diproses",
      value: data.filter((s) => s.status === "Diproses").length,
      color: "text-amber-600 dark:text-amber-400",
      icon: <Clock className="h-4 w-4 text-amber-400 shrink-0" />,
    },
    {
      label: "Selesai",
      value: data.filter((s) => s.status === "Selesai").length,
      color: "text-emerald-600 dark:text-emerald-400",
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
    },
  ];

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      {/* ─── Page Header ─── */}
      <PageHeader
        title="Surat Masuk"
        description="Kelola semua dokumen masuk dari instansi luar secara digital"
        icon={<Mail className="h-6 w-6" />}
        iconBg="bg-blue-500/10"
        iconColor="text-blue-600"
        actions={
          <>
            {/* Cetak Buku Agenda */}
            <Button
              variant="outline"
              onClick={handleExportPDF}
              className="rounded-xl gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 dark:border-indigo-800/50 dark:text-indigo-400 dark:hover:bg-indigo-900/20"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Cetak Buku Agenda</span>
              <span className="sm:hidden">Cetak</span>
            </Button>

            {/* Catat Surat Baru */}
            <Button
              onClick={openAddDialog}
              className="rounded-xl gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-sm shadow-blue-500/25"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Catat Surat Baru</span>
              <span className="sm:hidden">Catat</span>
            </Button>
          </>
        }
      />

      {/* ─── Search & Filter Bar ─── */}
      <SearchFilterBar
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Cari nomor, perihal, atau asal surat..."
        accentColor="focus-visible:ring-blue-500"
        rightSlot={
          <>
            <Button variant="outline" className="rounded-xl gap-2 shrink-0">
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filter</span>
            </Button>
            <Button
              variant="outline"
              className="rounded-xl gap-2 shrink-0"
              onClick={handleExport}
            >
              <FileDown className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <div className="h-6 w-px bg-slate-200 dark:bg-zinc-800 mx-1 hidden sm:block" />
            <div className="flex bg-slate-100 dark:bg-zinc-800/80 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("table")}
                className={cn("h-8 w-8 rounded-lg", viewMode === "table" && "bg-white dark:bg-zinc-700 shadow-sm")}
              >
                <LayoutList className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("kanban")}
                className={cn("h-8 w-8 rounded-lg", viewMode === "kanban" && "bg-white dark:bg-zinc-700 shadow-sm")}
              >
                <Columns className="h-4 w-4" />
              </Button>
            </div>
          </>
        }
      />

      {/* ─── Stats Strip ─── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200/60 dark:border-zinc-800/60 px-4 py-3 flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {stat.icon}
              <span className="text-xs text-muted-foreground leading-tight truncate">
                {stat.label}
              </span>
            </div>
            <span
              className={`text-lg font-bold tabular-nums shrink-0 ${stat.color}`}
            >
              {stat.value}
            </span>
          </div>
        ))}
      </motion.div>

      {/* ─── Main View (Table or Kanban) ─── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: "easeOut" }}
      >
        {viewMode === "kanban" ? (
          <KanbanBoard 
            data={filteredData} 
            onStatusChange={(id, status) => {
              setData(data.map(item => item._dbId === id ? { ...item, status: status as any } : item));
            }} 
          />
        ) : (
        <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 dark:bg-zinc-950/60 hover:bg-slate-50/80 border-slate-100 dark:border-zinc-800/50">
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300 pl-6">
                    No. Surat
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Asal Surat
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Perihal
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Tanggal
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">
                    Status &amp; Prioritas
                  </TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300 text-right pr-6">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="p-0 border-0">
                      <SkeletonTable rows={5} cols={6} />
                    </TableCell>
                  </TableRow>
                ) : noResults ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="p-0 border-0">
                      <EmptyState
                        icon={<Search className="h-8 w-8" />}
                        title="Tidak ada hasil ditemukan"
                        description={`Tidak ada surat yang cocok dengan "${searchTerm}". Coba kata kunci lain.`}
                        action={
                          <Button
                            variant="outline"
                            onClick={() => setSearchTerm("")}
                            className="rounded-xl"
                          >
                            Reset Pencarian
                          </Button>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-slate-100 dark:border-zinc-800/50 hover:bg-blue-50/40 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      {/* ── No. Surat ── */}
                      <TableCell className="pl-6 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[12px] font-semibold text-blue-700 dark:text-blue-400 leading-tight">
                            {item.nomor}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.id}
                          </span>
                        </div>
                      </TableCell>

                      {/* ── Asal ── */}
                      <TableCell className="py-3.5">
                        <span className="text-sm text-slate-700 dark:text-slate-300 max-w-[160px] block truncate">
                          {item.asal}
                        </span>
                      </TableCell>

                      {/* ── Perihal ── */}
                      <TableCell className="py-3.5">
                        <div className="flex items-start gap-2 max-w-[230px]">
                          {item.fileType === "pdf" ? (
                            <FileText className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                          ) : (
                            <FileImage className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <span
                              className="text-sm truncate block"
                              title={item.perihal}
                            >
                              {item.perihal}
                            </span>
                            {item.catatan && (
                              <span className="text-[11px] text-muted-foreground truncate block italic mt-0.5">
                                {item.catatan}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* ── Tanggal ── */}
                      <TableCell className="py-3.5">
                        <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {formatTanggalID(item.tanggal)}
                        </span>
                      </TableCell>

                      {/* ── Status + Prioritas ── */}
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <StatusBadge status={item.status} />
                          <StatusBadge status={item.prioritas} />
                        </div>
                      </TableCell>

                      {/* ── Aksi Dropdown ── */}
                      <TableCell className="pr-6 py-3.5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 transition-colors text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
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
                                className="cursor-pointer gap-2 font-medium"
                                onClick={() => setTimelineTarget(item)}
                              >
                                <Activity className="h-4 w-4 text-emerald-500" />
                                Riwayat Jejak
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() => openViewer(item)}
                              >
                                <Eye className="h-4 w-4" />
                                Lihat Dokumen
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() => openEditDialog(item)}
                              >
                                <Edit className="h-4 w-4" />
                                Edit Data
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer gap-2 text-indigo-600 dark:text-indigo-400 focus:bg-indigo-50 dark:focus:bg-indigo-950/30 focus:text-indigo-700"
                                onClick={() => openDisposisi(item)}
                              >
                                <GitBranch className="h-4 w-4" />
                                Disposisikan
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
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>

          {/* ─── Table Footer ─── */}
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
                <span className="h-7 w-7 rounded-md bg-blue-500/10 border border-blue-200/60 dark:border-blue-800/50 text-blue-700 dark:text-blue-400 text-xs font-semibold inline-flex items-center justify-center">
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
        </Card>
        )}
      </motion.div>

      {/* ════════════════════════════════════════════════════════════════════════
          DIALOGS
      ════════════════════════════════════════════════════════════════════════ */}

      {/* ─── Add / Edit Surat Dialog ─────────────────────────────────────────── */}
      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsFormOpen(false);
            resetForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 shrink-0">
                {editItem ? (
                  <Edit className="h-5 w-5" />
                ) : (
                  <Mail className="h-5 w-5" />
                )}
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">
                  {editItem ? "Edit Data Surat" : "Catat Surat Masuk Baru"}
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  {editItem
                    ? "Ubah data surat yang sudah tercatat sebelumnya."
                    : "Isi data surat yang diterima dari instansi luar."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* AI Scanner Banner */}
          <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-200/50 dark:border-blue-900/50 rounded-xl p-3 flex items-center justify-between gap-4 mt-2 mb-1">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">AI Surat Scanner</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Isi otomatis Nomor & Perihal dengan memindai kertas surat.</p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setIsScannerOpen(true)}
              disabled={isOcrProcessing}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 shrink-0 text-xs px-3 h-8"
            >
              {isOcrProcessing ? "Memproses..." : "Scan Kertas"}
            </Button>
          </div>

          {/* Webcam Scanner Component */}
          <WebcamScanner 
            open={isScannerOpen}
            onOpenChange={setIsScannerOpen}
            onCapture={(image) => {
              setScannedImage(image);
              setIsScannerOpen(false);
              processOCR(image);
            }} 
          />

          <div className="space-y-4">
            {/* Nomor Surat */}
            <div className="space-y-1.5">
              <Label
                htmlFor="sm-nomor"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Nomor Surat <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sm-nomor"
                placeholder={`Contoh: 421.2/045/SD.02/${new Date().getFullYear()}`}
                value={form.nomor}
                onChange={(e) => setForm({ ...form, nomor: e.target.value })}
                className={`rounded-xl h-10 font-mono text-sm ${
                  isDuplicate
                    ? "border-red-400 focus-visible:ring-red-400"
                    : "focus-visible:ring-blue-500"
                }`}
              />
              <AnimatePresence>
                {isDuplicate && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-3 py-2 mt-1">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>Nomor surat ini sudah tercatat dalam sistem!</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Asal Surat */}
            <div className="space-y-1.5">
              <Label
                htmlFor="sm-asal"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Asal Surat <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sm-asal"
                placeholder="Contoh: Dinas Pendidikan Kota"
                value={form.asal}
                onChange={(e) => setForm({ ...form, asal: e.target.value })}
                className="rounded-xl h-10 focus-visible:ring-blue-500"
              />
            </div>

            {/* Perihal */}
            <div className="space-y-1.5">
              <Label
                htmlFor="sm-perihal"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Perihal <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sm-perihal"
                placeholder="Ringkasan isi surat..."
                value={form.perihal}
                onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                className="rounded-xl h-10 focus-visible:ring-blue-500"
              />
            </div>

            {/* Tanggal + Prioritas */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="sm-tanggal"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Tanggal Terima <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sm-tanggal"
                  type="date"
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="rounded-xl h-10 focus-visible:ring-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="sm-prioritas"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Prioritas
                </Label>
                <select
                  id="sm-prioritas"
                  value={form.prioritas}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      prioritas: e.target.value as "Tinggi" | "Normal",
                    })
                  }
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 text-foreground"
                >
                  <option value="Normal">Normal</option>
                  <option value="Tinggi">Tinggi (Penting)</option>
                </select>
              </div>
            </div>

            {/* Lampiran / Scan */}
            <div className="space-y-1.5 mt-4">
              <Label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Lampiran Dokumen Fisik
              </Label>
              {scannedImage ? (
                <div className="relative w-full h-40 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                  <img src={scannedImage} alt="Scanned document" className="w-full h-full object-contain" />
                  <Button 
                    variant="destructive" 
                    size="icon" 
                    className="absolute top-2 right-2 w-8 h-8 rounded-full"
                    onClick={() => setScannedImage(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <FileDropzone 
                    onFileAccepted={(file) => {
                      toast.success(`File ${file.name} berhasil dilampirkan.`);
                      // In a real app, this file would be uploaded to Supabase Storage
                      const objectUrl = URL.createObjectURL(file);
                      setScannedImage(objectUrl);
                      if (file.type.startsWith("image/")) {
                        processOCR(file);
                      } else {
                        toast.info("Auto-fill OCR hanya berlaku untuk file JPG/PNG.");
                      }
                    }}
                  />
                  <div 
                    onClick={() => setIsScannerOpen(true)}
                    className="flex-1 border-2 border-dashed border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl h-24 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-sm hover:bg-emerald-100/50 dark:hover:bg-emerald-900/40 cursor-pointer transition-colors font-medium"
                  >
                    <Camera className="w-5 h-5 mr-2" /> Scan via Kamera
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dialog Footer */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800">
            <Button
              variant="outline"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
              className="rounded-xl"
            >
              Batal
            </Button>
            <Button
              onClick={handleFormSubmit}
              disabled={isDuplicate}
              className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white"
            >
              {editItem ? "Simpan Perubahan" : "Simpan Surat"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Webcam Scanner Dialog */}
      <WebcamScanner 
        open={isScannerOpen} 
        onOpenChange={setIsScannerOpen} 
        onCapture={(img) => {
          setScannedImage(img);
          processOCR(img);
        }} 
      />

      {/* ─── Disposisi Dialog ────────────────────────────────────────────────── */}
      <Dialog
        open={disposisiTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDisposisiTarget(null);
            setDisposisiCatatan("");
          }
        }}
      >
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 shrink-0">
                <GitBranch className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">
                  Disposisi Surat
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  Tentukan status tindak lanjut dan tambahkan catatan disposisi.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {disposisiTarget && (
            <div className="space-y-4 mt-2">
              {/* Surat context card */}
              <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/50 rounded-xl border border-slate-200/60 dark:border-zinc-700/60 space-y-1">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Surat dari
                </p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {disposisiTarget.asal}
                </p>
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {disposisiTarget.nomor}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 italic leading-relaxed">
                  {disposisiTarget.perihal}
                </p>
              </div>

              {/* Status Tindak Lanjut */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="disp-status"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Status Tindak Lanjut <span className="text-red-500">*</span>
                </Label>
                <select
                  id="disp-status"
                  value={disposisiStatus}
                  onChange={(e) =>
                    setDisposisiStatus(e.target.value as "Diproses" | "Selesai")
                  }
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 text-foreground"
                >
                  <option value="Diproses">
                    Diproses — Sedang ditindaklanjuti
                  </option>
                  <option value="Selesai">
                    Selesai — Sudah selesai diproses
                  </option>
                </select>

                {/* Inline status indicator */}
                <motion.div
                  key={disposisiStatus}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border ${
                    disposisiStatus === "Selesai"
                      ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40"
                      : "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40"
                  }`}
                >
                  {disposisiStatus === "Selesai" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {disposisiStatus === "Selesai"
                      ? "Surat akan ditandai sebagai selesai diproses"
                      : "Surat akan ditandai sebagai sedang diproses"}
                  </span>
                </motion.div>
              </div>

              {/* Catatan */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="disp-catatan"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Catatan Disposisi
                  <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
                    (opsional)
                  </span>
                </Label>
                <Textarea
                  id="disp-catatan"
                  placeholder="Tambahkan catatan tindak lanjut, instruksi, atau keterangan..."
                  value={disposisiCatatan}
                  onChange={(e) => setDisposisiCatatan(e.target.value)}
                  rows={3}
                  className="rounded-xl resize-none focus-visible:ring-indigo-500 text-sm"
                />
              </div>
            </div>
          )}

          {/* Dialog Footer */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800">
            <Button
              variant="outline"
              onClick={() => {
                setDisposisiTarget(null);
                setDisposisiCatatan("");
              }}
              className="rounded-xl"
            >
              Batal
            </Button>
            <Button
              onClick={() =>
                disposisiTarget &&
                handleDisposisi(
                  disposisiTarget,
                  disposisiStatus,
                  disposisiCatatan,
                )
              }
              className={`rounded-xl text-white gap-2 ${
                disposisiStatus === "Selesai"
                  ? "bg-emerald-600 hover:bg-emerald-500"
                  : "bg-amber-600 hover:bg-amber-500"
              }`}
            >
              {disposisiStatus === "Selesai" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              Disposisi Surat
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Document Viewer (dark — intentional design) ─────────────────────── */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent
          className="sm:max-w-3xl max-h-[90vh] bg-zinc-950 text-white border-zinc-800/80 p-0 overflow-hidden rounded-2xl"
          showCloseButton={false}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/80 border-b border-zinc-800/80 backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700/50">
                {activeDoc?.fileType === "pdf" ? (
                  <FileText className="h-4 w-4 text-red-400" />
                ) : (
                  <FileImage className="h-4 w-4 text-sky-400" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-100 truncate max-w-xs sm:max-w-lg">
                  {activeDoc?.perihal}
                </p>
                <p className="text-[11px] text-zinc-500 font-mono truncate">
                  {activeDoc?.nomor}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 gap-2 h-8 text-xs"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Unduh</span>
              </Button>
              <Button
                onClick={() => setIsViewerOpen(false)}
                variant="ghost"
                size="icon"
                className="rounded-lg text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 h-8 w-8"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Tutup</span>
              </Button>
            </div>
          </div>

          {/* Viewer body */}
          <div
            className="flex items-center justify-center bg-zinc-950 relative overflow-hidden"
            style={{ height: "56vh" }}
          >
            {/* Grid overlay */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 48px)," +
                  "repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 48px)",
              }}
            />
            {/* Radial glow */}
            <div className="absolute inset-0 bg-radial-[ellipse_60%_50%_at_50%_50%] from-zinc-800/30 to-transparent" />

            <div className="relative z-10 flex flex-col items-center gap-6 text-center px-8">
              {/* File mock */}
              <motion.div
                key={activeDoc?.id}
                initial={{ scale: 0.85, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative w-32 h-40 rounded-2xl bg-zinc-800/70 border border-zinc-700/60 flex flex-col items-center justify-center shadow-2xl shadow-black/60 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-600/10 to-transparent" />
                {activeDoc?.fileType === "pdf" ? (
                  <FileText className="h-14 w-14 text-red-400/90" />
                ) : (
                  <FileImage className="h-14 w-14 text-sky-400/90" />
                )}
                <span className="text-[9px] uppercase tracking-widest text-zinc-500 mt-2 font-mono">
                  {activeDoc?.fileType?.toUpperCase()}
                </span>
                {/* Corner fold */}
                <div className="absolute top-0 right-0 w-0 h-0 border-t-[14px] border-r-[14px] border-t-zinc-700 border-r-zinc-900/80" />
              </motion.div>

              {/* Metadata */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.12 }}
                className="space-y-2 max-w-sm"
              >
                <p className="text-base font-semibold text-zinc-100 leading-snug">
                  {activeDoc?.perihal}
                </p>
                <p className="text-sm text-zinc-400">
                  dari{" "}
                  <span className="text-zinc-200 font-medium">
                    {activeDoc?.asal}
                  </span>
                </p>
                {activeDoc?.catatan && (
                  <p className="text-xs text-zinc-500 italic border-l-2 border-zinc-700 pl-3 text-left leading-relaxed">
                    {activeDoc.catatan}
                  </p>
                )}
                <div className="flex items-center justify-center gap-2 mt-3 pt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    Tampilan dokumen penuh tersedia setelah integrasi storage
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Viewer footer */}
          <div className="flex items-center justify-between border-t border-zinc-800/80 px-4 py-2.5 bg-zinc-900/60">
            <div className="flex items-center gap-2">
              {activeDoc && <StatusBadge status={activeDoc.status} />}
              {activeDoc && <StatusBadge status={activeDoc.prioritas} />}
            </div>
            <span className="text-[11px] text-zinc-500 font-mono">
              {activeDoc?.tanggal ? formatTanggalID(activeDoc.tanggal) : ""}
            </span>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Delete Confirm Dialog ───────────────────────────────────────────── */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Surat Masuk"
        description="Data surat ini akan dihapus secara permanen dan tidak dapat dipulihkan."
        itemName={deleteTarget?.nomor}
        confirmLabel="Hapus Permanen"
        onConfirm={handleDelete}
      />

      <TimelineJejak 
        isOpen={!!timelineTarget} 
        onClose={() => setTimelineTarget(null)} 
        data={timelineTarget} 
      />

      <PdfPreviewModal
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        pdfUrl={previewUrl}
        title={previewTitle}
      />
    </div>
  );
}
