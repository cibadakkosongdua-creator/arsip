"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Plus,
  Mail,
  Send,
  FileText,
  Users,
  Keyboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── FAB Items ──────────────────────────────────────────────────────────────

const FAB_ITEMS = [
  { icon: Mail, label: "Surat Masuk", href: "/surat-masuk", color: "bg-blue-500 hover:bg-blue-600" },
  { icon: Send, label: "Surat Keluar", href: "/surat-keluar", color: "bg-violet-500 hover:bg-violet-600" },
  { icon: Users, label: "Kepegawaian", href: "/kepegawaian", color: "bg-amber-500 hover:bg-amber-600" },
  { icon: FileText, label: "Generator", href: "/generator", color: "bg-emerald-500 hover:bg-emerald-600" },
  { icon: Keyboard, label: "Keyboard Shortcuts", action: () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "?" })), color: "bg-slate-600 hover:bg-slate-700" },
];

// ─── Component ──────────────────────────────────────────────────────────────

export function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col-reverse items-end gap-2.5 print:hidden">
      {/* Main FAB */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "h-14 w-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300",
          "bg-primary text-primary-foreground hover:shadow-xl hover:shadow-primary/25",
          isOpen && "rotate-45"
        )}
        style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
      >
        <Plus className="h-6 w-6 transition-transform duration-300" style={{ transform: isOpen ? "rotate(0deg)" : "rotate(0deg)" }} />
      </motion.button>

      {/* Action Items */}
      <AnimatePresence>
        {isOpen && (
          <>
            {FAB_ITEMS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.8 }}
                  transition={{ duration: 0.15, delay: i * 0.04 }}
                  className="flex items-center gap-2.5"
                >
                  {/* Label */}
                  <motion.span
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ delay: i * 0.04 + 0.05 }}
                    className="px-3 py-1.5 rounded-lg bg-background border border-border shadow-sm text-xs font-medium text-foreground whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>

                  {/* Mini FAB */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setIsOpen(false);
                      if (item.action) {
                        item.action();
                      } else if (item.href) {
                        router.push(item.href);
                      }
                    }}
                    className={cn(
                      "h-11 w-11 rounded-xl shadow-md flex items-center justify-center text-white transition-colors",
                      item.color
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </motion.button>
                </motion.div>
              );
            })}
          </>
        )}
      </AnimatePresence>

      {/* Backdrop on mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-[2px] -z-10 md:hidden"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
