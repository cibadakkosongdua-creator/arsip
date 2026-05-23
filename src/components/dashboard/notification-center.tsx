"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Mail,
  FileText,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

type NotificationType = "surat" | "pegawai" | "deadline" | "system";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

// ─── Demo notifications ────────────────────────────────────────────────────

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "surat",
    title: "Surat Masuk Baru",
    description: "Surat dari Dinas Pendidikan — Perihal: Rakor Semester Genap",
    time: "5 menit lalu",
    read: false,
  },
  {
    id: "2",
    type: "deadline",
    title: "Deadline Disposisi",
    description: "3 surat belum didisposisi lebih dari 3 hari",
    time: "1 jam lalu",
    read: false,
  },
  {
    id: "3",
    type: "pegawai",
    title: "Berkas Belum Lengkap",
    description: "2 pegawai memiliki kelengkapan berkas di bawah 50%",
    time: "2 jam lalu",
    read: false,
  },
  {
    id: "4",
    type: "system",
    title: "Backup Otomatis Selesai",
    description: "Data arsip berhasil di-backup ke cloud storage",
    time: "Kemarin",
    read: true,
  },
  {
    id: "5",
    type: "surat",
    title: "SK Terbit",
    description: "SK Kenaikan Pangkat a.n. Ahmad Riyadi telah diterbitkan",
    time: "Kemarin",
    read: true,
  },
];

// ─── Icon + color map ───────────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: React.ElementType; color: string; bg: string }
> = {
  surat: {
    icon: Mail,
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/30",
  },
  pegawai: {
    icon: Users,
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-950/30",
  },
  deadline: {
    icon: AlertTriangle,
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-950/30",
  },
  system: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
  },
};

// ─── NotificationCenter ─────────────────────────────────────────────────────

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] =
    useState<Notification[]>(DEMO_NOTIFICATIONS);

  useEffect(() => {
    setMounted(true);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <>
      {/* ── Trigger Button ── */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 relative transition-all hover:scale-105"
        onClick={() => setIsOpen(true)}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-white dark:ring-zinc-900 px-1"
          >
            {unreadCount}
          </motion.span>
        )}
      </Button>

      {/* ── Slide-Over Panel (Rendered via Portal to escape stacking context) ── */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsOpen(false)}
                  className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
                />

                {/* Panel */}
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-background border-l border-border shadow-2xl z-[100] flex flex-col"
                >
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
                    <div>
                      <h2 className="text-base font-bold">Notifikasi</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {unreadCount > 0
                          ? `${unreadCount} belum dibaca`
                          : "Semua sudah dibaca"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={markAllRead}
                          className="text-xs text-primary h-7"
                        >
                          Tandai Semua
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsOpen(false)}
                        className="h-8 w-8 rounded-lg"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Notification List */}
                  <div className="flex-1 overflow-y-auto">
                    <AnimatePresence mode="popLayout">
                      {notifications.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-center justify-center py-20 text-muted-foreground"
                        >
                          <Bell className="h-10 w-10 mb-3 opacity-30" />
                          <p className="text-sm font-medium">
                            Tidak ada notifikasi
                          </p>
                        </motion.div>
                      ) : (
                        notifications.map((notif, i) => {
                          const config = TYPE_CONFIG[notif.type];
                          const Icon = config.icon;

                          return (
                            <motion.div
                              key={notif.id}
                              layout
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20, height: 0 }}
                              transition={{
                                duration: 0.2,
                                delay: i * 0.03,
                              }}
                              onClick={() => markAsRead(notif.id)}
                              className={cn(
                                "px-5 py-3.5 border-b border-border/50 cursor-pointer transition-colors hover:bg-muted/40 group",
                                !notif.read && "bg-primary/[0.03]"
                              )}
                            >
                              <div className="flex gap-3">
                                {/* Icon */}
                                <div
                                  className={cn(
                                    "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                                    config.bg
                                  )}
                                >
                                  <Icon
                                    className={cn("h-4 w-4", config.color)}
                                  />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <p
                                      className={cn(
                                        "text-sm leading-snug",
                                        !notif.read
                                          ? "font-semibold text-foreground"
                                          : "font-medium text-muted-foreground"
                                      )}
                                    >
                                      {notif.title}
                                    </p>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        dismiss(notif.id);
                                      }}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                    >
                                      <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                                    </button>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                    {notif.description}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-1.5">
                                    <Clock className="h-3 w-3 text-muted-foreground/60" />
                                    <span className="text-[10px] text-muted-foreground/60">
                                      {notif.time}
                                    </span>
                                    {!notif.read && (
                                      <span className="ml-auto w-2 h-2 rounded-full bg-primary" />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
