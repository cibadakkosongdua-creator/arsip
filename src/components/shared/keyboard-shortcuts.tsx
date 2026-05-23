"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SHORTCUTS = [
  {
    category: "Navigasi",
    items: [
      { keys: ["Ctrl", "K"], desc: "Buka Command Palette" },
      { keys: ["Ctrl", "M"], desc: "Surat Masuk" },
      { keys: ["Ctrl", "G"], desc: "Generator Surat" },
      { keys: ["?"],          desc: "Tampilkan shortcut ini" },
      { keys: ["Esc"],        desc: "Tutup panel / dialog" },
    ],
  },
  {
    category: "Tabel",
    items: [
      { keys: ["Ctrl", "E"], desc: "Export ke Excel" },
      { keys: ["Ctrl", "P"], desc: "Cetak dokumen" },
      { keys: ["Ctrl", "F"], desc: "Fokus ke pencarian" },
    ],
  },
  {
    category: "Form",
    items: [
      { keys: ["Ctrl", "S"], desc: "Simpan (saat form terbuka)" },
      { keys: ["Esc"],        desc: "Batal / tutup form" },
    ],
  },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target as HTMLElement).tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <>


      {/* Panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/30 dark:bg-black/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={cn(
                "fixed bottom-20 right-6 z-50 w-80",
                "bg-white dark:bg-zinc-900 rounded-2xl",
                "border border-slate-200 dark:border-zinc-800",
                "shadow-2xl shadow-slate-300/30 dark:shadow-black/30",
                "overflow-hidden",
              )}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <Keyboard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold">
                    Keyboard Shortcuts
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-lg"
                  onClick={() => setOpen(false)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Shortcuts list */}
              <div className="p-4 space-y-4 max-h-80 overflow-y-auto">
                {SHORTCUTS.map((group) => (
                  <div key={group.category}>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                      {group.category}
                    </p>
                    <div className="space-y-1.5">
                      {group.items.map((item) => (
                        <div
                          key={item.desc}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="text-xs text-slate-600 dark:text-slate-400">
                            {item.desc}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {item.keys.map((key, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300"
                              >
                                {key}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-5 py-2.5 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/40">
                <p className="text-[10px] text-muted-foreground text-center">
                  Tekan{" "}
                  <kbd className="px-1 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-zinc-700 font-mono">
                    ?
                  </kbd>{" "}
                  untuk membuka/menutup panel ini
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
