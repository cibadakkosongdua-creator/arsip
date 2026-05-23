"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, FileText, Calendar, Building, Stamp } from "lucide-react";
import { SEKOLAH, formatTanggalID } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Particles } from "@/components/ui/particles";
import { useTheme } from "next-themes";
import { BorderBeam } from "@/components/ui/border-beam";

export default function VerifyPage() {
  const params = useParams();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  // Dekode ID surat yang di-replace slash-nya dengan dash di generator
  const rawId = decodeURIComponent(params.id as string);
  const nomorSurat = rawId.replace(/-/g, "/"); // Restore the slashes

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 w-full h-full">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-[500px] bg-emerald-500/20 dark:bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />
        <Particles
          className="absolute inset-0"
          quantity={50}
          ease={80}
          color={resolvedTheme === "dark" ? "#34d399" : "#10b981"}
          refresh
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="relative overflow-hidden border-0 shadow-2xl shadow-emerald-900/10 dark:shadow-emerald-900/20 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl">
          <BorderBeam size={150} duration={8} delay={0} colorFrom="#10b981" colorTo="#34d399" />
          
          <CardContent className="p-8 pt-10 flex flex-col items-center text-center">
            {/* Header Shield Icon */}
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-30 rounded-full animate-pulse" />
              <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl rotate-3 flex items-center justify-center shadow-lg border border-emerald-300/30">
                <ShieldCheck className="w-10 h-10 text-white -rotate-3" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
              DOKUMEN VALID
            </h1>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full mb-8">
              Tanda Tangan Elektronik Terverifikasi
            </p>

            {/* Details Box */}
            <div className="w-full bg-slate-50 dark:bg-zinc-950/50 rounded-2xl p-5 border border-slate-100 dark:border-zinc-800/60 space-y-4 text-left">
              <div className="flex items-start gap-3">
                <Building className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Instansi Penerbit</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{SEKOLAH.nama}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{SEKOLAH.alamat}</p>
                </div>
              </div>

              <div className="h-px w-full bg-slate-200 dark:bg-zinc-800" />

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Nomor Referensi Dokumen</p>
                  <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 bg-slate-200/50 dark:bg-zinc-800/50 px-2 py-0.5 rounded inline-block">
                    {nomorSurat}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-slate-200 dark:bg-zinc-800" />

              <div className="flex items-start gap-3">
                <Stamp className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Penandatangan</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{SEKOLAH.nama_kepsek}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Kepala Sekolah ({SEKOLAH.nip_kepsek})</p>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Diperiksa pada: {formatTanggalID(new Date().toISOString(), { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })} WIB</span>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 mt-6 tracking-wide">
          SISTEM ARSIP DIGITAL ENTERPRISE © {new Date().getFullYear()}
        </p>
      </motion.div>
    </div>
  );
}
