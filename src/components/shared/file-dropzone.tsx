"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, File, X, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  onFileAccepted: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  className?: string;
  helperText?: string;
}

export function FileDropzone({
  onFileAccepted,
  accept = {
    "application/pdf": [".pdf"],
  },
  maxSize = 5242880, // 5MB
  className,
  helperText = "Format didukung: PDF (Maks. 5MB)",
}: FileDropzoneProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        setSelectedFile(file);
        setIsSuccess(true);
        onFileAccepted(file);
        
        // Reset success animation state after 2s
        setTimeout(() => setIsSuccess(false), 2000);
      }
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
  });

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "relative overflow-hidden group cursor-pointer transition-all duration-300 rounded-xl border-2 border-dashed",
          "p-8 flex flex-col items-center justify-center text-center outline-none",
          isDragActive
            ? "border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]"
            : isDragReject
            ? "border-red-500 bg-red-50 dark:bg-red-900/10"
            : "border-slate-300 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-600 bg-slate-50 dark:bg-zinc-900/50 hover:bg-slate-100 dark:hover:bg-zinc-800/80"
        )}
      >
        <input {...getInputProps()} />

        {/* Liquid wave animation when dragging */}
        <AnimatePresence>
          {isDragActive && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="absolute inset-0 bg-emerald-500/10 pointer-events-none rounded-xl"
            />
          )}
        </AnimatePresence>

        <div className="relative z-10 flex flex-col items-center">
          {/* Icon */}
          <motion.div
            animate={{
              y: isDragActive ? -10 : 0,
              scale: isDragActive ? 1.1 : 1,
            }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "p-4 rounded-full mb-3 shadow-sm transition-colors",
              isSuccess
                ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400"
                : isDragReject
                ? "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400"
                : isDragActive
                ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400"
                : "bg-white text-slate-500 dark:bg-zinc-800 dark:text-slate-400"
            )}
          >
            {isSuccess ? (
              <CheckCircle className="w-8 h-8" />
            ) : isDragReject ? (
              <X className="w-8 h-8" />
            ) : (
              <UploadCloud className="w-8 h-8" />
            )}
          </motion.div>

          {/* Text */}
          <h4
            className={cn(
              "text-base font-semibold mb-1 transition-colors",
              isSuccess || isDragActive
                ? "text-emerald-700 dark:text-emerald-400"
                : isDragReject
                ? "text-red-600 dark:text-red-400"
                : "text-slate-700 dark:text-slate-300"
            )}
          >
            {isSuccess
              ? "File Berhasil Dipilih!"
              : isDragActive
              ? "Lepaskan file di sini..."
              : isDragReject
              ? "Format file tidak didukung"
              : "Tarik & Lepas File ke Sini"}
          </h4>

          <p className="text-xs text-muted-foreground max-w-xs">
            {isDragActive
              ? "Kami siap menerima file Anda"
              : "atau klik untuk menelusuri dari perangkat keras Anda."}
          </p>
          {!isDragActive && !isSuccess && (
            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-4 border border-slate-200 dark:border-zinc-800 px-2.5 py-0.5 rounded-full bg-white dark:bg-zinc-950">
              {helperText}
            </p>
          )}
        </div>
      </div>

      {/* Selected File Preview list */}
      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="mt-3"
          >
            <div className="flex items-center justify-between p-3 rounded-lg border border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400 rounded-md shrink-0">
                  <File className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
