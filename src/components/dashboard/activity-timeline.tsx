"use client";

import { motion } from "framer-motion";
import {
  Mail,
  FileText,
  Users,
  Printer,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

type ActivityType = "surat_masuk" | "surat_keluar" | "pegawai" | "cetak" | "system";

interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  time: string;
  user?: string;
}

// ─── Demo data ──────────────────────────────────────────────────────────────

const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: "1",
    type: "surat_masuk",
    title: "Surat masuk dicatat",
    description: "No. 421/SM/2026 — Undangan Rakor Dinas",
    time: "10 menit lalu",
    user: "Admin",
  },
  {
    id: "2",
    type: "cetak",
    title: "DUK dicetak",
    description: "Daftar Urut Kepangkatan periode 2026",
    time: "30 menit lalu",
    user: "Admin",
  },
  {
    id: "3",
    type: "pegawai",
    title: "Data pegawai diperbarui",
    description: "Ahmad Riyadi, S.Pd — Golongan IV/a",
    time: "1 jam lalu",
    user: "Admin",
  },
  {
    id: "4",
    type: "surat_keluar",
    title: "Surat keluar terbit",
    description: "No. 045/SK/2026 — Surat Tugas PPDB",
    time: "2 jam lalu",
    user: "Admin",
  },
  {
    id: "5",
    type: "system",
    title: "Backup otomatis",
    description: "56 dokumen berhasil disinkronkan",
    time: "3 jam lalu",
  },
];

// ─── Icon config ────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  ActivityType,
  { icon: React.ElementType; color: string; dotColor: string }
> = {
  surat_masuk: { icon: Mail, color: "text-blue-500", dotColor: "bg-blue-500" },
  surat_keluar: { icon: FileText, color: "text-violet-500", dotColor: "bg-violet-500" },
  pegawai: { icon: Users, color: "text-amber-500", dotColor: "bg-amber-500" },
  cetak: { icon: Printer, color: "text-emerald-500", dotColor: "bg-emerald-500" },
  system: { icon: CheckCircle2, color: "text-slate-400", dotColor: "bg-slate-400" },
};

// ─── Component ──────────────────────────────────────────────────────────────

interface ActivityTimelineProps {
  items?: ActivityItem[];
  maxItems?: number;
  className?: string;
}

export function ActivityTimeline({
  items = DEMO_ACTIVITIES,
  maxItems = 5,
  className,
}: ActivityTimelineProps) {
  const display = items.slice(0, maxItems);

  return (
    <div className={cn("relative", className)}>
      {/* Vertical line */}
      <div className="absolute left-[17px] top-2 bottom-2 w-px bg-border" />

      <div className="space-y-0.5">
        {display.map((activity, i) => {
          const config = TYPE_CONFIG[activity.type];
          const Icon = config.icon;

          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.06 }}
              className="relative flex gap-3 py-2.5 px-1 group"
            >
              {/* Dot on timeline */}
              <div className="relative z-10 flex items-center justify-center shrink-0">
                <div
                  className={cn(
                    "h-[35px] w-[35px] rounded-xl flex items-center justify-center bg-background border border-border shadow-sm group-hover:shadow-md group-hover:border-primary/30 transition-all",
                  )}
                >
                  <Icon className={cn("h-4 w-4", config.color)} />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <p className="text-sm font-medium text-foreground leading-snug">
                  {activity.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3 text-muted-foreground/50" />
                  <span className="text-[10px] text-muted-foreground/60">
                    {activity.time}
                  </span>
                  {activity.user && (
                    <>
                      <span className="text-[10px] text-muted-foreground/30">•</span>
                      <span className="text-[10px] text-muted-foreground/60">
                        {activity.user}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
