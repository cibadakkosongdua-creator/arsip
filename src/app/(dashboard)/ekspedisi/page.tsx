"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Truck, Search, CheckCircle2, Navigation, PenTool, User, X, Clock, MapPin, Send } from "lucide-react";
import { db } from "@/lib/supabase";
import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SignaturePad } from "@/components/shared/signature-pad";
import { formatTanggalID } from "@/lib/constants";
import { useConfetti } from "@/hooks/use-confetti";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";

type EkspedisiItem = {
  _dbId: string;
  nomor: string;
  tujuan: string;
  perihal: string;
  tanggal: string;
  status: "Draft" | "Terkirim" | "Dibatalkan";
  penerima?: string;
  signature_url?: string;
};

export default function EkspedisiPage() {
  const [data, setData] = useState<EkspedisiItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { fire } = useConfetti();

  // Signature Dialog State
  const [isSignDialogOpen, setIsSignDialogOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<EkspedisiItem | null>(null);
  const [namaPenerima, setNamaPenerima] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);
    // Fetch surat keluar as the source for expedition
    const { data: rows, error } = await db()
      .from("surat_keluar")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && rows) {
      setData(
        rows.map((r: any) => ({
          _dbId: r.id,
          nomor: r.nomor_surat,
          tujuan: r.tujuan_surat,
          perihal: r.perihal,
          tanggal: r.tanggal_surat,
          status: r.status || "Draft",
        }))
      );
    }
    setIsLoading(false);
  }

  const openSignDialog = (item: EkspedisiItem) => {
    setActiveItem(item);
    setNamaPenerima("");
    setIsSignDialogOpen(true);
  };

  const handleSaveSignature = async (signatureDataUrl: string) => {
    if (!activeItem) return;
    if (!namaPenerima.trim()) {
      toast.error("Mohon isi nama penerima surat!");
      return;
    }

    const toastId = toast.loading("Menyimpan tanda terima...");
    
    // In a real app, we would upload signatureDataUrl to Supabase Storage,
    // get the public URL, and save it to a new 'ekspedisi' table or 'surat_keluar' columns.
    // For now, we update the status in surat_keluar to 'Terkirim'.
    
    const { error } = await db()
      .from("surat_keluar")
      .update({ status: "Terkirim" })
      .eq("id", activeItem._dbId);

    if (error) {
      toast.error("Gagal menyimpan data ke server.", { id: toastId });
    } else {
      // Update local state to reflect the change visually
      setData(prev => 
        prev.map(item => 
          item._dbId === activeItem._dbId 
            ? { ...item, status: "Terkirim", penerima: namaPenerima, signature_url: signatureDataUrl } 
            : item
        )
      );
      toast.success("Tanda terima berhasil disimpan!", { id: toastId });
      fire("success");
      setIsSignDialogOpen(false);
    }
  };

  const filteredData = data.filter(
    (d) =>
      d.nomor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.tujuan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.perihal.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-10">
      <PageHeader
        title="Buku Ekspedisi Digital"
        description="Bawa aplikasi ini di HP Anda saat mengantar surat, lalu minta penerima tanda tangan langsung di layar."
        icon={<Truck className="h-6 w-6" />}
        iconBg="bg-orange-500/10"
        iconColor="text-orange-600"
      />

      <SearchFilterBar
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Cari nomor surat, perihal, atau instansi tujuan..."
        accentColor="focus-visible:ring-orange-500"
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/60 rounded-xl p-4 flex flex-col items-center justify-center shadow-sm">
          <Send className="w-5 h-5 text-blue-500 mb-1" />
          <p className="text-2xl font-bold">{data.length}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Surat</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/60 rounded-xl p-4 flex flex-col items-center justify-center shadow-sm">
          <Clock className="w-5 h-5 text-amber-500 mb-1" />
          <p className="text-2xl font-bold">{data.filter(d => d.status !== "Terkirim").length}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Belum Diantar</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/60 rounded-xl p-4 flex flex-col items-center justify-center shadow-sm md:col-span-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-1" />
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{data.filter(d => d.status === "Terkirim").length}</p>
          <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 uppercase tracking-widest font-bold">Selesai Diantar & Tertanda Tangan</p>
        </div>
      </div>

      {/* List / Grid of Letters to Deliver */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {filteredData.map((item, idx) => (
            <motion.div
              key={item._dbId}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
            >
              <Card className={cn(
                "overflow-hidden h-full border transition-all duration-300 shadow-sm",
                item.status === "Terkirim" 
                  ? "border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-950/10" 
                  : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-md hover:border-orange-300 dark:hover:border-orange-700/50"
              )}>
                <CardContent className="p-0">
                  <div className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 block mb-0.5">Tujuan Instansi</span>
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                          <span className="line-clamp-1">{item.tujuan}</span>
                        </h3>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="bg-slate-50 dark:bg-zinc-800/50 rounded-lg p-3 mb-4 border border-slate-100 dark:border-zinc-800">
                      <p className="text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-0.5">Detail Surat</p>
                      <p className="font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">{item.nomor}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2 leading-snug">{item.perihal}</p>
                      <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatTanggalID(item.tanggal)}
                      </p>
                    </div>

                    <div className="mt-auto pt-2">
                      {item.status === "Terkirim" ? (
                        <div className="flex items-center gap-3 bg-white dark:bg-zinc-950 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                          {item.signature_url ? (
                            <img src={item.signature_url} alt="Tanda Tangan" className="w-12 h-12 object-contain bg-white rounded-md border border-slate-100 shrink-0" />
                          ) : (
                            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-md flex items-center justify-center text-emerald-600 shrink-0">
                              <CheckCircle2 className="w-6 h-6" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">Penerima</p>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{item.penerima || "Telah Diterima"}</p>
                          </div>
                        </div>
                      ) : (
                        <Button 
                          onClick={() => openSignDialog(item)}
                          className="w-full bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-sm shadow-orange-600/20 gap-2 h-11"
                        >
                          <PenTool className="w-4 h-4" /> Minta Tanda Tangan
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Signature Dialog */}
      <Dialog open={isSignDialogOpen} onOpenChange={setIsSignDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden bg-slate-50 dark:bg-zinc-950">
          {activeItem && (
            <>
              <div className="bg-orange-500 p-6 text-white">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold flex items-center gap-2">
                    <PenTool className="w-5 h-5" /> Tanda Terima Dokumen
                  </DialogTitle>
                  <DialogDescription className="text-orange-100">
                    Mohon tanda tangan di bawah ini sebagai bukti penerimaan surat.
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="p-6 pt-4 space-y-5">
                <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Surat yang Diantar</p>
                  <p className="font-mono text-xs text-blue-600 dark:text-blue-400 font-bold mb-1">{activeItem.nomor}</p>
                  <p className="text-sm font-semibold line-clamp-2">{activeItem.perihal}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {activeItem.tujuan}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nama-penerima" className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                    Nama Terang Penerima
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="nama-penerima"
                      value={namaPenerima}
                      onChange={(e) => setNamaPenerima(e.target.value)}
                      placeholder="Masukkan nama lengkap..."
                      className="pl-9 h-11 rounded-xl bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 focus-visible:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest flex items-center justify-between">
                    <span>Tanda Tangan Digital</span>
                    <span className="text-[10px] text-orange-500 font-normal normal-case">Gunakan jari/stylus</span>
                  </Label>
                  <div className="bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-inner">
                    <SignaturePad 
                      onSave={handleSaveSignature} 
                      onCancel={() => setIsSignDialogOpen(false)} 
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
