"use client";

import { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import { Eraser, Save, Check } from "lucide-react";

interface SignaturePadProps {
  onSave: (signatureDataUrl: string) => void;
  onCancel?: () => void;
}

export function SignaturePad({ onSave, onCancel }: SignaturePadProps) {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [isSaved, setIsSaved] = useState(false);

  const clear = () => {
    sigCanvas.current?.clear();
    setIsSaved(false);
  };

  const save = () => {
    if (sigCanvas.current?.isEmpty()) {
      alert("Tanda tangan masih kosong!");
      return;
    }
    const dataUrl = sigCanvas.current?.getTrimmedCanvas().toDataURL("image/png");
    if (dataUrl) {
      setIsSaved(true);
      onSave(dataUrl);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-xl overflow-hidden bg-white dark:bg-zinc-900/50 group cursor-crosshair">
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{
            className: "w-full h-[200px] signature-canvas",
          }}
        />
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <p className="text-[10px] text-muted-foreground bg-background/80 px-2 py-1 rounded-md">
            Tanda tangan di sini
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={clear} type="button" className="text-red-500 hover:text-red-600 hover:bg-red-50">
          <Eraser className="w-4 h-4 mr-2" /> Hapus
        </Button>
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel} type="button">
              Batal
            </Button>
          )}
          <Button size="sm" onClick={save} type="button" disabled={isSaved} className={isSaved ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}>
            {isSaved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {isSaved ? "Tersimpan" : "Simpan TTE"}
          </Button>
        </div>
      </div>
    </div>
  );
}
