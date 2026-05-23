"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// ─── Shortcut definitions ───────────────────────────────────────────────────

const SHORTCUT_GROUPS = [
  {
    title: "Navigasi",
    shortcuts: [
      { keys: ["Ctrl", "K"], description: "Buka Command Palette" },
      { keys: ["Ctrl", "B"], description: "Toggle Sidebar" },
      { keys: ["Ctrl", "/"], description: "Fokus Pencarian" },
    ],
  },
  {
    title: "Aksi Cepat",
    shortcuts: [
      { keys: ["Ctrl", "N"], description: "Tambah Data Baru" },
      { keys: ["Ctrl", "P"], description: "Cetak Halaman" },
      { keys: ["Ctrl", "S"], description: "Simpan" },
      { keys: ["Esc"], description: "Tutup Dialog" },
    ],
  },
  {
    title: "Halaman",
    shortcuts: [
      { keys: ["G", "D"], description: "Dashboard" },
      { keys: ["G", "M"], description: "Surat Masuk" },
      { keys: ["G", "K"], description: "Surat Keluar" },
      { keys: ["G", "P"], description: "Kepegawaian" },
    ],
  },
  {
    title: "Lainnya",
    shortcuts: [
      { keys: ["?"], description: "Tampilkan Pintasan Keyboard" },
      { keys: ["Ctrl", "D"], description: "Toggle Dark Mode" },
    ],
  },
];

// ─── Component ──────────────────────────────────────────────────────────────

export function KeyboardShortcutsHelp() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      // "?" key (shift + /)
      if (
        e.key === "?" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-3xl rounded-3xl border border-slate-200/50 dark:border-emerald-500/20 shadow-[0_20px_60px_-15px_rgba(16,185,129,0.2)] max-w-lg w-full max-h-[80vh] overflow-hidden pointer-events-auto">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <div>
                  <h2 className="text-base font-bold">Pintasan Keyboard</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tekan <kbd className="px-1.5 py-0.5 rounded bg-muted border text-[10px] font-mono">?</kbd> untuk toggle
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Content */}
              <div className="px-6 py-4 overflow-y-auto max-h-[60vh] space-y-5">
                {SHORTCUT_GROUPS.map((group) => (
                  <div key={group.title}>
                    <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                      {group.title}
                    </h3>
                    <div className="space-y-1">
                      {group.shortcuts.map((shortcut) => (
                        <div
                          key={shortcut.description}
                          className="flex items-center justify-between py-2 px-2.5 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <span className="text-sm text-foreground">
                            {shortcut.description}
                          </span>
                          <div className="flex items-center gap-1">
                            {shortcut.keys.map((key, ki) => (
                              <kbd
                                key={ki}
                                className="inline-flex items-center justify-center min-w-[26px] h-[26px] px-1.5 rounded-md bg-muted border border-border text-[11px] font-mono font-medium text-muted-foreground shadow-sm"
                              >
                                {key}
                              </kbd>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-6 py-3 border-t border-border bg-muted/30">
                <p className="text-[10px] text-muted-foreground text-center">
                  Tekan <kbd className="px-1 py-0.5 rounded bg-muted border text-[9px] font-mono">Esc</kbd> untuk menutup
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
