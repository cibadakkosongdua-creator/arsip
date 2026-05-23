"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2 } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title = "Konfirmasi Hapus",
  description = "Tindakan ini tidak dapat dibatalkan.",
  itemName,
  confirmLabel = "Hapus Permanen",
  cancelLabel = "Batal",
  variant = "danger",
  onConfirm,
}: ConfirmDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } finally {
      setIsLoading(false);
      onOpenChange(false);
    }
  };

  const iconClass = variant === "danger" ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" : "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400";
  const btnClass = variant === "danger" ? "bg-red-600 hover:bg-red-500 text-white" : "bg-amber-600 hover:bg-amber-500 text-white";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className={`w-14 h-14 rounded-2xl ${iconClass} flex items-center justify-center mb-4`}>
            <AlertTriangle className="h-7 w-7" />
          </div>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="text-sm">
            {itemName && <span className="block font-semibold text-foreground mb-1">&quot;{itemName}&quot;</span>}
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3 mt-4 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading} className="rounded-xl">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} disabled={isLoading} className={`rounded-xl ${btnClass}`}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
