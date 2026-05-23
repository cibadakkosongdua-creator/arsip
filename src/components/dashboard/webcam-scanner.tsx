"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, X, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useUISound } from "@/hooks/use-ui-sound";

interface WebcamScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (base64Image: string) => void;
}

export function WebcamScanner({ open, onOpenChange, onCapture }: WebcamScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isScanning, setIsScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { play } = useUISound();

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setIsScanning(true);
    } catch (err) {
      setError("Gagal mengakses kamera. Pastikan izin kamera diberikan.");
      toast.error("Gagal mengakses kamera.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }, []);

  // When dialog opens/closes
  useEffect(() => {
    if (open) {
      setCapturedImage(null);
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    play("click"); // shutter sound
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Draw raw image
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Simulate CamScanner effect: Grayscale + High Contrast
    // Get image data
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      // Grayscale
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      let gray = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // High Contrast (Thresholding/Contrast Boost)
      const contrast = 1.5;
      gray = (gray - 128) * contrast + 128;
      
      // Clamp
      if (gray < 0) gray = 0;
      if (gray > 255) gray = 255;
      
      data[i] = gray;     // red
      data[i + 1] = gray; // green
      data[i + 2] = gray; // blue
    }
    
    ctx.putImageData(imgData, 0, 0);
    
    const base64 = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedImage(base64);
    stopCamera();
    
    // Play success magic sound after filter applied
    setTimeout(() => play("success"), 300);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-zinc-950 border-zinc-800 text-white p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-zinc-800/50 absolute top-0 left-0 w-full z-10 bg-black/40 backdrop-blur-md">
          <DialogTitle className="flex items-center gap-2 text-zinc-100">
            <Camera className="w-5 h-5 text-emerald-400" />
            Scanner Kamera Terintegrasi
          </DialogTitle>
        </DialogHeader>

        <div className="relative aspect-video w-full bg-black flex items-center justify-center min-h-[400px]">
          {error ? (
            <div className="text-zinc-400 flex flex-col items-center gap-2">
              <X className="w-8 h-8 text-red-500" />
              <p>{error}</p>
            </div>
          ) : capturedImage ? (
            // Preview Scanned Image
            <img 
              src={capturedImage} 
              alt="Scanned result" 
              className="w-full h-full object-contain"
            />
          ) : (
            // Live Video Feed
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 border-[4px] border-emerald-500/30 m-8 rounded-2xl pointer-events-none">
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 px-3 py-1 rounded-full text-xs text-white/80 backdrop-blur-sm">
                  Posisikan dokumen dalam bingkai
                </div>
              </div>
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="p-4 bg-zinc-900 border-t border-zinc-800 flex justify-between items-center">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-zinc-400 hover:text-white hover:bg-zinc-800">
            Batal
          </Button>
          
          {capturedImage ? (
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleRetake} className="border-zinc-700 hover:bg-zinc-800 text-zinc-200">
                <RefreshCw className="w-4 h-4 mr-2" /> Ulangi
              </Button>
              <Button onClick={handleConfirm} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Check className="w-4 h-4 mr-2" /> Gunakan Hasil Scan
              </Button>
            </div>
          ) : (
            <Button 
              onClick={capturePhoto} 
              disabled={!!error || !isScanning}
              className="w-16 h-16 rounded-full bg-white hover:bg-zinc-200 flex items-center justify-center shadow-lg border-4 border-zinc-700/50 transition-transform active:scale-95"
            >
              <div className="w-12 h-12 rounded-full border border-zinc-300" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
