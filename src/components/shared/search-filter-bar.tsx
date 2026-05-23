"use client";
import { useState, useRef, useEffect } from "react";
import { Search, Mic } from "lucide-react";
import { toast } from "sonner";
import { useUISound } from "@/hooks/use-ui-sound";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchFilterBarProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  rightSlot?: React.ReactNode;        // extra buttons (Filter, Export, Print)
  className?: string;
  accentColor?: string;               // focus ring color e.g. "focus-visible:ring-emerald-500"
}

export function SearchFilterBar({
  placeholder = "Cari...",
  value,
  onChange,
  rightSlot,
  className,
  accentColor = "focus-visible:ring-emerald-500",
}: SearchFilterBarProps) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { play } = useUISound();

  useEffect(() => {
    // Initialize Speech Recognition
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = "id-ID";

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          onChange(transcript);
          setIsListening(false);
          play("success"); // Play sound on successful recognition
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          if (event.error !== 'aborted') {
            toast.error("Gagal mengenali suara: " + event.error);
            play("error");
          }
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, [onChange, play]);

  const toggleListen = () => {
    if (!recognitionRef.current) {
      toast.error("Browser Anda tidak mendukung fitur Voice Search. Coba gunakan Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      play("click");
    } else {
      try {
        onChange(""); // clear previous text
        recognitionRef.current.start();
        setIsListening(true);
        play("pop"); // play starting sound
        toast("Silakan mulai bicara...", { icon: "🎙️" });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className={cn("flex flex-col sm:flex-row items-stretch sm:items-center gap-3", className)}>
      {/* Search input */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "pl-10 pr-16 h-11 rounded-xl bg-white dark:bg-zinc-900/50",
            "border-slate-200 dark:border-zinc-800",
            "shadow-sm",
            accentColor,
            isListening && "border-emerald-500 ring-2 ring-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-50/10 dark:bg-emerald-900/10"
          )}
        />
        
        {/* Voice Search Button */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {value && !isListening && (
            <button
              onClick={() => onChange("")}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <span className="text-[10px] font-bold bg-slate-200 dark:bg-zinc-800 rounded-full w-4 h-4 flex items-center justify-center">✕</span>
            </button>
          )}
          
          <button
            onClick={toggleListen}
            className={cn(
              "p-1.5 rounded-md transition-all duration-300 relative",
              isListening 
                ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            )}
            title="Pencarian Suara"
          >
            {isListening ? (
              <>
                <span className="absolute inset-0 rounded-md animate-ping bg-emerald-400/40" />
                <Mic className="h-4 w-4 relative z-10" />
              </>
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
      {/* Right slot for action buttons */}
      {rightSlot && (
        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
        </div>
      )}
    </div>
  );
}
