import { motion } from "framer-motion";
import { CheckCircle2, Clock, Mail } from "lucide-react";
import { formatTanggalID } from "@/lib/constants";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export type TimelineItem = {
  nomor: string;
  perihal: string;
  tanggal: string;
  status: "Baru" | "Diproses" | "Selesai";
  catatan?: string;
};

interface TimelineJejakProps {
  isOpen: boolean;
  onClose: () => void;
  data: TimelineItem | null;
}

export function TimelineJejak({ isOpen, onClose, data }: TimelineJejakProps) {
  if (!data) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-white/90 dark:bg-zinc-950/90 backdrop-blur-2xl border-slate-200/50 dark:border-emerald-500/20 shadow-2xl rounded-2xl overflow-hidden">
        <DialogHeader className="pb-4 border-b border-slate-100 dark:border-zinc-800/50">
          <DialogTitle className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-emerald-400 dark:to-teal-200">
            Riwayat Jejak Surat
          </DialogTitle>
          <DialogDescription className="mt-1.5">
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{data.nomor}</span>
            <br />
            <span className="text-xs text-muted-foreground mt-0.5 inline-block">{data.perihal}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="pt-4 pb-2 px-2">
          <div className="ml-4 border-l-2 border-slate-200 dark:border-zinc-800 space-y-8">
            
            {/* Node 1: Diterima */}
            <div className="relative pl-6">
              <span className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 ring-4 ring-white dark:ring-zinc-950/90">
                <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </span>
              <div className="flex flex-col">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Surat Diterima & Terdaftar</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tercatat dalam sistem pada {formatTanggalID(data.tanggal)}
                </p>
              </div>
            </div>

            {/* Node 2: Disposisi (if diproses or selesai) */}
            {(data.status === "Diproses" || data.status === "Selesai") && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="relative pl-6"
              >
                <span className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-500/20 ring-4 ring-white dark:ring-zinc-950/90">
                  <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </span>
                <div className="flex flex-col">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Disposisi & Proses</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Surat sedang atau telah didisposisikan.
                  </p>
                  {data.catatan && (
                    <div className="mt-2 text-[11px] bg-slate-50 dark:bg-zinc-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-zinc-800/50 text-slate-600 dark:text-slate-300 italic shadow-inner">
                      "{data.catatan}"
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Node 3: Selesai (if selesai) */}
            {data.status === "Selesai" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative pl-6"
              >
                <span className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/20 ring-4 ring-white dark:ring-zinc-950/90 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                  <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </span>
                <div className="flex flex-col">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Selesai Ditindaklanjuti</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Seluruh proses telah rampung dan diarsipkan.
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
