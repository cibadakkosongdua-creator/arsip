"use client";

import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { Printer, X, Tag } from "lucide-react";
import { usePrint, getPrintCSS } from "@/hooks/use-print";
import { useUISound } from "@/hooks/use-ui-sound";
import { SEKOLAH, APP_URL } from "@/lib/constants";

interface CetakLabelQrProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderKode: string;
  folderLabel: string;
}

export function CetakLabelQr({ open, onOpenChange, folderKode, folderLabel }: CetakLabelQrProps) {
  const PRINT_AREA_ID = "print-label-qr";
  const { handlePrint, printClass } = usePrint();
  const { play } = useUISound();

  const handlePrintWithSound = () => {
    play("success");
    handlePrint();
  };

  // Format a realistic physical url for the QR. 
  // It directs to a scanner or verification link that auto-filters the specific classification code.
  const qrUrl = `${APP_URL}/klasifikasi?kode=${folderKode.replace(".", "-")}`;

  return (
    <>
      {/* ── PRINT AREA (Hidden from screen) ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: getPrintCSS(PRINT_AREA_ID, "A4"),
        }}
      />
      <div id={PRINT_AREA_ID} className={printClass}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 p-8 bg-white text-black font-sans">
          {/* Print 6 labels per page for stickering map folders */}
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border-4 border-black p-4 rounded-xl flex flex-col items-center justify-center text-center max-w-[8cm] aspect-[4/3]">
              <h2 className="text-sm font-bold uppercase mb-1">{SEKOLAH.nama}</h2>
              <div className="text-[10px] uppercase font-semibold text-gray-500 mb-3 border-b-2 border-black w-full pb-1">
                KODE: {folderKode}
              </div>
              <QRCodeSVG 
                value={qrUrl} 
                size={100} 
                level="H" 
                includeMargin={true} 
              />
              <p className="mt-3 font-bold text-xs max-w-[200px] leading-tight">
                {folderLabel}
              </p>
              <p className="text-[9px] mt-1 italic text-gray-600">
                Scan untuk melihat isi map
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── DIALOG ── */}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-indigo-500" />
              Cetak Stiker Map
            </DialogTitle>
            <DialogDescription>
              Stiker ini akan diprint dalam format kertas A4 yang dapat digunting dan ditempelkan pada *Map Odner* fisik di lemari arsip.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 dark:border-zinc-700">
              <QRCodeSVG 
                value={qrUrl} 
                size={140} 
                level="H" 
                includeMargin={false} 
              />
            </div>
            <div className="mt-4 text-center">
              <div className="font-bold text-lg">{folderKode}</div>
              <div className="text-sm text-slate-500 font-medium">{folderLabel}</div>
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button variant="ghost" onClick={() => { play("click"); onOpenChange(false); }}>
              Batal
            </Button>
            <Button onClick={handlePrintWithSound} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
              <Printer className="w-4 h-4" />
              Print Stiker (A4)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
