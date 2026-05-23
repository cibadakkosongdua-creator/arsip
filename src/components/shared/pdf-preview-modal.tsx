"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Maximize, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string | null;
  title?: string;
}

export function PdfPreviewModal({
  isOpen,
  onClose,
  pdfUrl,
  title = "Preview Dokumen",
}: PdfPreviewModalProps) {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !pdfUrl) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-[95vw] h-[90vh] md:w-[85vw] max-w-5xl bg-zinc-950/80 border border-white/10 shadow-2xl rounded-2xl overflow-hidden flex flex-col backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/20 shrink-0">
            <h3 className="font-semibold text-white truncate max-w-[70%]">
              {title}
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white hover:bg-white/10 hover:text-white transition-colors"
                onClick={() => window.open(pdfUrl, "_blank")}
                title="Buka di tab baru"
              >
                <Maximize className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white hover:bg-white/10 hover:text-white transition-colors"
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = pdfUrl;
                  a.download = `${title}.pdf`;
                  a.click();
                }}
                title="Unduh"
              >
                <Download className="h-4 w-4" />
              </Button>
              <div className="w-px h-4 bg-white/20 mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white hover:bg-white/10 hover:text-white transition-colors"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* PDF Viewer Body */}
          <div className="flex-1 bg-zinc-900/50 w-full relative">
            <iframe
              src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-full border-none"
              title={title}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
