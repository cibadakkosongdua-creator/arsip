"use client";

import { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, CreditCard } from "lucide-react";
import { usePrint, getPrintCSS } from "@/hooks/use-print";
import { QRCodeSVG } from "qrcode.react";
import { SEKOLAH, APP_URL } from "@/lib/constants";
import { useUISound } from "@/hooks/use-ui-sound";

interface Pegawai {
  id: string;
  nama: string;
  nip: string;
  jabatan: string;
  inisial: string;
}

interface IdCardGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pegawai: Pegawai | null;
}

export function IdCardGenerator({ open, onOpenChange, pegawai }: IdCardGeneratorProps) {
  const PRINT_AREA_ID = "print-id-card";
  const { handlePrint, printClass } = usePrint();
  const { play } = useUISound();

  if (!pegawai) return null;

  const handlePrintCard = () => {
    play("success");
    handlePrint();
  };

  // Real world ID Card standard size is roughly 54mm x 86mm (CR80)
  return (
    <>
      {/* Print CSS explicitly for ID Card dimension */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @media print {
            body * {
              visibility: hidden;
            }
            .${printClass}, .${printClass} * {
              visibility: visible;
            }
            .${printClass} {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              display: flex;
              gap: 20px;
              justify-content: flex-start;
              align-items: flex-start;
            }
            .id-card-page {
              page-break-inside: avoid;
            }
            @page {
              size: A4 portrait;
              margin: 1cm;
            }
          }
        `,
        }}
      />

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-2xl bg-zinc-100 dark:bg-zinc-950"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-teal-600" />
              Preview ID Card Pegawai
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col sm:flex-row gap-6 items-center justify-center py-6 overflow-x-auto bg-zinc-200/50 dark:bg-zinc-900 rounded-xl border border-zinc-300 dark:border-zinc-800">
            <div id={PRINT_AREA_ID} className={`${printClass} flex gap-4 p-4`}>
              
              {/* --- FRONT CARD --- */}
              <div 
                className="relative id-card-page overflow-hidden bg-white shrink-0 shadow-lg"
                style={{ width: "54mm", height: "86mm", borderRadius: "3mm" }}
              >
                {/* Background Pattern / Header */}
                <div className="absolute top-0 left-0 w-full h-[35%] bg-gradient-to-b from-teal-500 to-emerald-600 rounded-b-[20px]" />
                
                {/* Content */}
                <div className="relative z-10 w-full h-full flex flex-col items-center pt-4 px-3 text-center">
                  <h3 className="text-[9px] font-bold text-white uppercase tracking-wider mb-0.5 leading-tight">
                    {SEKOLAH.nama}
                  </h3>
                  <p className="text-[6px] text-teal-100 font-medium tracking-widest uppercase mb-4">
                    ID Card Pegawai
                  </p>
                  
                  {/* Photo / Initials */}
                  <div className="w-[28mm] h-[28mm] bg-white p-1 rounded-2xl shadow-md mb-3 z-10 border border-slate-100">
                    <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold text-2xl">
                      {pegawai.inisial}
                    </div>
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 flex flex-col items-center justify-center w-full px-1">
                    <h2 className="text-[11px] font-bold text-slate-800 leading-tight mb-1">
                      {pegawai.nama}
                    </h2>
                    <p className="text-[8px] font-semibold text-teal-600 mb-0.5">
                      {pegawai.jabatan}
                    </p>
                    <p className="text-[7px] text-slate-500 font-mono">
                      NIP. {pegawai.nip || "-"}
                    </p>
                  </div>
                  
                  {/* Footer */}
                  <div className="w-full h-[6mm] bg-teal-50 mt-auto flex items-center justify-center border-t border-teal-100">
                    <p className="text-[5px] text-teal-600 font-medium">Valid until: Dec 2026</p>
                  </div>
                </div>
              </div>

              {/* --- BACK CARD --- */}
              <div 
                className="relative id-card-page overflow-hidden bg-white shrink-0 shadow-lg flex flex-col"
                style={{ width: "54mm", height: "86mm", borderRadius: "3mm" }}
              >
                {/* Header Back */}
                <div className="w-full bg-teal-600 py-2 px-3">
                  <p className="text-[7px] font-bold text-white uppercase tracking-wider text-center">
                    Ketentuan Penggunaan
                  </p>
                </div>
                
                <div className="flex-1 px-4 py-3 flex flex-col items-center text-center">
                  <ul className="text-[6px] text-slate-600 text-left list-disc list-outside ml-2 space-y-1.5 mb-auto">
                    <li>Kartu ini adalah milik sah {SEKOLAH.nama}.</li>
                    <li>Wajib dikenakan selama jam kerja dan di lingkungan sekolah.</li>
                    <li>Kartu ini tidak dapat dipindahtangankan.</li>
                    <li>Jika menemukan kartu ini, harap kembalikan ke Tata Usaha {SEKOLAH.nama}.</li>
                  </ul>
                  
                  {/* QR Code */}
                  <div className="mt-4 flex flex-col items-center">
                    <div className="p-1 border border-slate-200 rounded bg-white">
                      <QRCodeSVG 
                        value={`${APP_URL}/verify/${pegawai.id}`} 
                        size={45} 
                        level="M" 
                      />
                    </div>
                    <p className="text-[5px] text-slate-400 mt-1">Scan for validation</p>
                  </div>
                </div>
                
                {/* Footer Back */}
                <div className="w-full py-1.5 bg-slate-800 text-center">
                  <p className="text-[5px] text-slate-300 font-medium">
                    {SEKOLAH.alamat}
                  </p>
                </div>
              </div>

            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => { play("click"); onOpenChange(false); }}>
              Tutup
            </Button>
            <Button onClick={handlePrintCard} className="bg-teal-600 hover:bg-teal-700 text-white gap-2">
              <Printer className="w-4 h-4" />
              Cetak ID Card Bolak-Balik
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
