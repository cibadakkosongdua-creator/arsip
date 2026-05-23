"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  FolderOpen,
  Plus,
  Loader2,
  ExternalLink,
  FileText,
  User,
  Users,
  Briefcase,
  GraduationCap,
  Award,
  FileCheck2,
  Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { getSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { IdCardGenerator } from "@/components/dashboard/id-card-generator";

// Document definitions
const DOCUMENTS = [
  { id: "ktp_kk", name: "Scan KTP & KK", icon: User, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "ijazah", name: "Ijazah Terakhir", icon: GraduationCap, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { id: "sk_cpns", name: "SK Pengangkatan", icon: FileText, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { id: "serdik", name: "Sertifikat Pendidik", icon: Award, color: "text-amber-500", bg: "bg-amber-500/10" },
  { id: "skbm", name: "SK Pembagian Tugas", icon: Briefcase, color: "text-rose-500", bg: "bg-rose-500/10" },
  { id: "pkb", name: "Penilaian Kinerja", icon: FileCheck2, color: "text-teal-500", bg: "bg-teal-500/10" },
];

export default function DetailKepegawaianPage() {
  const params = useParams();
  const router = useRouter();
  const namaSlug = decodeURIComponent(params.id as string);
  const supabase = getSupabase();

  const [pegawai, setPegawai] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);

  useEffect(() => {
    async function fetchPegawai() {
      try {
        const { data, error }: { data: any; error: any } = await supabase
          .from("pegawai")
          .select("*")
          .ilike("nama", `${namaSlug}%`)
          .single();

        if (error) throw error;

        // Transform row to internal type
        const p = {
          id: data.id,
          nama: data.nama,
          nip: data.nip ?? "-",
          golongan: data.golongan ?? "-",
          tmt: data.tmt_golongan ?? "-",
          jabatan: data.jabatan,
          status: data.status_kepegawaian,
          mapel: data.mata_pelajaran ?? "-",
          kelengkapan: data.kelengkapan_berkas ?? 0,
          foto_url: data.foto_url,
          inisial:
            data.foto_initials ??
            data.nama
              .split(" ")
              .map((w: string) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase(),
          dokumen_urls: data.dokumen_urls || {},
        };
        setPegawai(p);
      } catch (err) {
        console.error("Error fetching pegawai:", err);
        toast.error("Gagal memuat data pegawai.");
      } finally {
        setLoading(false);
      }
    }
    if (namaSlug) fetchPegawai();
  }, [namaSlug, supabase]);

  const handleUploadBerkas = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docId: string,
    docName: string
  ) => {
    const file = e.target.files?.[0];
    if (!file || !pegawai) return;

    try {
      setUploadingDoc(docId);
      
      const formData = new FormData();
      formData.append("file", file);
      formData.append("modul", "kepegawaian");
      formData.append("kodeAgenda", `KEP-${pegawai.id}`);
      formData.append("perihal", `Dokumen ${docName} - ${pegawai.nama}`);
      formData.append("statusKepegawaian", pegawai.status);
      formData.append("pegawaiNama", pegawai.nama);
      formData.append("pegawaiNip", pegawai.nip ?? "");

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
      
      if (result.success) {
        // Real tracking: Simpan URL berkas ke dalam dokumen_urls (JSONB)
        const prevDocs = pegawai.dokumen_urls || {};
        const newDocs = { ...prevDocs, [docId]: result.viewUrl };
        const keysCount = Object.keys(newDocs).length;
        const newKelengkapan = Math.round((keysCount / 6) * 100);

        const { error: updateError } = await (supabase as any)
          .from("pegawai")
          .update({ 
             kelengkapan_berkas: newKelengkapan,
             dokumen_urls: newDocs
          })
          .eq("id", pegawai.id);
          
        if (!updateError) {
           setPegawai({ ...pegawai, kelengkapan: newKelengkapan, dokumen_urls: newDocs });
        }
        
        toast.success(`Berhasil mengupload ${docName} ke Folder Pegawai!`);
      } else {
        throw new Error(result.error || "Gagal mengupload berkas");
      }
    } catch (err: any) {
      toast.error(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setUploadingDoc(null);
      e.target.value = "";
    }
  };

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pegawai) return;

    try {
      setIsUploadingFoto(true);
      
      const formData = new FormData();
      formData.append("file", file);
      formData.append("pegawaiId", pegawai.id);

      const res = await fetch("/api/kepegawaian/avatar", {
        method: "POST",
        body: formData,
      });

      let result;
      const text = await res.text();
      try {
        result = JSON.parse(text);
      } catch (e) {
        throw new Error(`Invalid JSON from server: ${text.substring(0, 50)}...`);
      }
      
      if (res.ok && result.success) {
         setPegawai({ ...pegawai, foto_url: result.url });
         toast.success(result.message || "Foto profil berhasil diperbarui!");
      } else {
        throw new Error(result.error || "Gagal mengupload foto");
      }
    } catch (err: any) {
      toast.error(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setIsUploadingFoto(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!pegawai) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Users className="h-12 w-12 text-slate-300 mb-4" />
        <h2 className="text-xl font-bold">Pegawai tidak ditemukan</h2>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full pb-16">
      {/* ── Back Navigation ── */}
      <Button
        variant="ghost"
        onClick={() => router.push("/kepegawaian")}
        className="mb-6 gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 pl-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Pegawai
      </Button>

      {/* ── Hero Profile Card ── */}
      <Card className="p-0 border-0 shadow-2xl shadow-teal-900/5 dark:shadow-black/40 overflow-hidden mb-10 bg-white dark:bg-zinc-950 rounded-3xl relative">
        <CardContent className="p-0">
          <div className="h-44 relative overflow-hidden bg-slate-900 rounded-t-3xl">
            {/* Aurora Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700" />
            <div className="absolute -top-20 -left-20 w-72 h-72 bg-emerald-400/40 blur-[80px] rounded-full mix-blend-screen" />
            <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-cyan-400/40 blur-[80px] rounded-full mix-blend-screen" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />
          </div>
          <div className="flex flex-col items-center pb-8 z-10 relative">
            <div className="relative h-28 w-28 md:h-36 md:w-36 -mt-14 md:-mt-18 shrink-0 bg-white dark:bg-zinc-950 rounded-full p-1.5 shadow-2xl ring-1 ring-slate-900/5 dark:ring-white/10 z-20 mx-auto">
              <CircularProgressbar
                value={pegawai.kelengkapan}
                strokeWidth={5}
                styles={buildStyles({
                  pathColor: pegawai.kelengkapan === 100 ? "#10b981" : pegawai.kelengkapan >= 50 ? "#f59e0b" : "#ef4444",
                  trailColor: "transparent",
                  strokeLinecap: "round",
                })}
              />
              <div className="absolute inset-2.5 md:inset-3 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-black text-3xl md:text-5xl shadow-inner overflow-hidden group">
                {pegawai.foto_url ? (
                  <img src={pegawai.foto_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  pegawai.inisial
                )}
                
                {/* Upload Overlay */}
                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                  {isUploadingFoto ? (
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <>
                      <Camera className="w-6 h-6 text-white mb-1" />
                      <span className="text-[10px] font-bold text-white uppercase tracking-wider">Ubah</span>
                    </>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleUploadFoto} disabled={isUploadingFoto} />
                </label>
              </div>
            </div>
            
            <div className="flex flex-col items-center mt-4 px-4 text-center max-w-2xl mx-auto">
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight flex items-center justify-center gap-2 flex-wrap">
                <span className="truncate">{pegawai.nama}</span>
                {pegawai.kelengkapan === 100 && (
                   <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-500 fill-emerald-100 dark:fill-emerald-950 shrink-0" />
                )}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mt-2 text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center px-2.5 py-0.5 md:py-1 rounded-md bg-slate-100/80 dark:bg-zinc-800/80 text-slate-700 dark:text-slate-300 font-mono text-xs md:text-sm tracking-wide font-semibold border border-slate-200/60 dark:border-zinc-700/60">
                  NIP. {pegawai.nip}
                </span>
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-slate-300 dark:bg-zinc-700 shrink-0" />
                <span className="inline-flex items-center px-2.5 py-0.5 md:py-1 text-xs md:text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  {pegawai.jabatan}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3 md:mt-4">
                <span className={cn(
                  "inline-flex items-center px-3 py-1 border rounded-full text-[11px] md:text-xs font-bold uppercase tracking-wider",
                  pegawai.status === "PNS" ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-900/50" : 
                  pegawai.status === "PPPK" ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-900/50" :
                  "bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/50"
                )}>
                  {pegawai.status}
                </span>
                <span className="inline-flex items-center px-3 py-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/50 rounded-full text-[11px] md:text-xs font-bold uppercase tracking-wider">
                  Golongan {pegawai.golongan}
                </span>
                <span className="inline-flex items-center px-3 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border border-teal-100 dark:border-teal-900/50 rounded-full text-[11px] md:text-xs font-bold uppercase tracking-wider">
                  TMT: {pegawai.tmt}
                </span>
              </div>
            </div>

            <div className="flex flex-row items-center justify-center gap-3 w-full px-6 mt-6 max-w-md mx-auto">
              <Button
                onClick={() => window.open(`https://drive.google.com/drive/search?q=${encodeURIComponent(pegawai.nama)}`, '_blank')}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 rounded-xl font-semibold transition-all hover:scale-[1.02] h-10"
              >
                <FolderOpen className="w-4 h-4 mr-2 shrink-0" />
                Buka Arsip
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowIdCard(true)}
                className="flex-1 border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded-xl font-semibold shadow-sm transition-all hover:scale-[1.02] h-10"
              >
                <Printer className="w-4 h-4 mr-2 shrink-0" />
                Cetak ID Card
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Documents Grid ── */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Arsip Digital & Dokumen</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-500">Kelengkapan:</span>
          <span className={cn(
            "text-lg font-black",
            pegawai.kelengkapan === 100 ? "text-emerald-500" : pegawai.kelengkapan >= 50 ? "text-amber-500" : "text-red-500"
          )}>
            {pegawai.kelengkapan}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DOCUMENTS.map((doc, idx) => {
          const fileUrl = pegawai.dokumen_urls?.[doc.id];
          const isComplete = !!fileUrl;
          const Icon = doc.icon;
          const isUploading = uploadingDoc === doc.id;

          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
            >
              <Card className={cn(
                "h-full border-slate-200/50 dark:border-zinc-800/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 rounded-2xl",
                isComplete ? "bg-gradient-to-br from-white to-emerald-50/50 dark:from-zinc-950 dark:to-emerald-950/20 border-emerald-100 dark:border-emerald-900/30" : "bg-white dark:bg-zinc-950"
              )}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", doc.bg)}>
                      <Icon className={cn("w-6 h-6", doc.color)} />
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <h3 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1 leading-tight line-clamp-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                        {doc.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                        {isComplete ? (
                          <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />Terverifikasi di Drive</>
                        ) : (
                          <><span className="w-1.5 h-1.5 rounded-full bg-amber-500 block" />Belum Diunggah</>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800/60 flex justify-end gap-2">
                    {isComplete && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(fileUrl, "_blank")}
                        className="h-9 px-3 rounded-xl border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900/50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                      >
                        <FolderOpen className="w-4 h-4" />
                      </Button>
                    )}
                    <div className="relative flex-1 sm:flex-none">
                      <Button
                        variant={isComplete ? "outline" : "default"}
                        size="sm"
                        className={cn(
                          "w-full sm:w-auto text-xs h-9 px-4 rounded-xl font-bold shadow-none relative transition-all duration-300",
                          !isComplete && "bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 hover:shadow-md",
                          isComplete && "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-slate-300"
                        )}
                        disabled={isUploading}
                      >
                        {isUploading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                        ) : isComplete ? (
                          <CheckCircle2 className="w-3.5 h-3.5 mr-2 text-emerald-500" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 mr-2" />
                        )}
                        {isUploading ? "Mengunggah..." : isComplete ? "Update" : "Upload"}
                      </Button>
                      
                      <input 
                        type="file" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        onChange={(e) => handleUploadBerkas(e, doc.id, doc.name)}
                        accept=".pdf,.jpg,.jpeg,.png"
                        disabled={isUploading}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <IdCardGenerator 
        open={showIdCard}
        onOpenChange={setShowIdCard}
        pegawai={pegawai}
      />
    </div>
  );
}
