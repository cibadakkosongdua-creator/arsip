"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, RefreshCw, Maximize, Settings, FileSearch, Trash2 } from "lucide-react";

export function GlobalContextMenu() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      // Ensure menu stays within screen bounds
      const x = Math.min(e.clientX, window.innerWidth - 220);
      const y = Math.min(e.clientY, window.innerHeight - 300);
      setPosition({ x, y });
      setIsOpen(true);
    };

    const handleClick = () => {
      if (isOpen) setIsOpen(false);
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("click", handleClick);
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -5 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="fixed z-[99999] w-56 rounded-xl border border-white/40 dark:border-zinc-700/50 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden p-1"
          style={{ top: position.y, left: position.x }}
        >
          <div className="flex flex-col gap-0.5">
            <ContextMenuItem icon={<RefreshCw size={14} />} label="Refresh" shortcut="Ctrl+R" onClick={() => window.location.reload()} />
            <ContextMenuItem icon={<Copy size={14} />} label="Salin URL" shortcut="Ctrl+C" onClick={() => navigator.clipboard.writeText(window.location.href)} />
            <div className="h-px bg-slate-200/50 dark:bg-zinc-700/50 my-1 mx-2" />
            <ContextMenuItem icon={<FileSearch size={14} />} label="Cari Dokumen" shortcut="Ctrl+K" />
            <ContextMenuItem icon={<Maximize size={14} />} label="Layar Penuh" shortcut="F11" onClick={() => document.documentElement.requestFullscreen()} />
            <div className="h-px bg-slate-200/50 dark:bg-zinc-700/50 my-1 mx-2" />
            <ContextMenuItem icon={<Settings size={14} />} label="Pengaturan" />
            <ContextMenuItem icon={<Trash2 size={14} className="text-red-500" />} label="Hapus Data (Tes)" className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ContextMenuItem({
  icon,
  label,
  shortcut,
  onClick,
  className
}: {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${className || "text-slate-700 dark:text-slate-200"}`}
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      {shortcut && <span className="text-xs text-slate-400 dark:text-zinc-500 tracking-widest">{shortcut}</span>}
    </button>
  );
}
