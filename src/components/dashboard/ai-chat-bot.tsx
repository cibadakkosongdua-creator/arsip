"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, FileText, Search, Loader2, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { db } from "@/lib/supabase";
import { formatTanggalID } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "ai";
  content: string;
  attachments?: any[];
};

export function AiChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      content: "Halo! Saya adalah Asisten AI Arsip Anda. Apa yang ingin Anda cari hari ini? (Contoh: 'Cari surat undangan rapat bulan lalu')",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const searchDatabase = async (query: string) => {
    const q = query.toLowerCase();
    
    // Simulating natural language extraction
    // Example: "cari surat undangan" -> keyword "undangan"
    const keywords = q.replace(/(cari|surat|tolong|carikan|tentang|dong)/g, "").trim().split(" ");
    const mainKeyword = keywords[0] || q;

    try {
      // Search in surat_masuk
      const { data: masukData } = await db()
        .from("surat_masuk")
        .select("*")
        .or(`perihal.ilike.%${mainKeyword}%,pengirim.ilike.%${mainKeyword}%`)
        .limit(2);

      // Search in surat_keluar
      const { data: keluarData } = await db()
        .from("surat_keluar")
        .select("*")
        .or(`perihal.ilike.%${mainKeyword}%,tujuan_surat.ilike.%${mainKeyword}%`)
        .limit(2);

      const results: any[] = [];
      if (masukData) results.push(...masukData.map((d: any) => ({ ...d, tipe: "Masuk" })));
      if (keluarData) results.push(...keluarData.map((d: any) => ({ ...d, tipe: "Keluar" })));

      return results;
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userQuery = input.trim();
    const newUserMsg: Message = { id: Date.now().toString(), role: "user", content: userQuery };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI thinking delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const results = await searchDatabase(userQuery);
    setIsTyping(false);

    if (results.length > 0) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "ai",
          content: `Tentu! Saya berhasil menemukan ${results.length} dokumen yang paling relevan dengan pencarian Anda:`,
          attachments: results,
        },
      ]);
    } else {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "ai",
          content: "Maaf, saya sudah menggeledah seluruh rak digital kita, tapi tidak menemukan dokumen yang cocok dengan kata kunci tersebut. Coba gunakan kata kunci lain!",
        },
      ]);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-24 z-50">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          <Button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "w-14 h-14 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all duration-500 overflow-hidden group",
              isOpen 
                ? "bg-slate-900 text-white rotate-90 scale-90" 
                : "bg-gradient-to-tr from-emerald-600 via-teal-600 to-amber-500 hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] border border-white/20"
            )}
          >
            {/* Animated background layer for the button */}
            {!isOpen && (
              <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
            )}
            
            {isOpen ? (
              <X className="w-6 h-6 relative z-10 pointer-events-none" />
            ) : (
              <div className="relative z-10 flex items-center justify-center pointer-events-none">
                <BrainCircuit className="w-6 h-6 text-white group-hover:scale-110 transition-transform duration-300" />
                <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
              </div>
            )}
          </Button>

          {/* Pulse rings when closed */}
          {!isOpen && (
            <>
              <div className="absolute inset-0 rounded-full bg-amber-500/20 animate-ping pointer-events-none" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-[-4px] rounded-full border border-emerald-500/30 animate-[spin_4s_linear_infinite] border-t-transparent border-r-transparent pointer-events-none" />
            </>
          )}
        </motion.div>
      </div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(10px)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-24 right-6 sm:right-24 w-[380px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[80vh] bg-white/90 dark:bg-zinc-950/90 backdrop-blur-2xl rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] border border-white/20 dark:border-zinc-800/50 flex flex-col overflow-hidden z-50 ring-1 ring-black/5 dark:ring-white/10"
          >
            
            {/* Header (Glassy Aurora) */}
            <div className="relative p-5 flex items-center gap-4 text-white overflow-hidden shrink-0 border-b border-white/10 dark:border-zinc-800/50">
              {/* Aurora Background */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 opacity-90" />
              <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent animate-[spin_10s_linear_infinite] mix-blend-overlay" />
              
              <div className="relative z-10 bg-white/20 p-2.5 rounded-2xl backdrop-blur-md shadow-inner border border-white/20">
                <BrainCircuit className="w-6 h-6 text-white drop-shadow-md" />
              </div>
              <div className="relative z-10 flex-1">
                <h3 className="font-bold text-lg tracking-tight drop-shadow-sm flex items-center gap-2 text-white">
                  Aurora <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] uppercase tracking-widest font-bold">AI</span>
                </h3>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)] animate-pulse" /> 
                  Sistem Aktif & Siap Membantu
                </p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gradient-to-b from-transparent to-slate-50/50 dark:to-zinc-900/20 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-zinc-800">
              {messages.map((msg) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id} 
                  className={cn("flex flex-col max-w-[85%]", msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start")}
                >
                  <div 
                    className={cn(
                      "p-3.5 rounded-2xl text-sm shadow-sm relative overflow-hidden group", 
                      msg.role === "user" 
                        ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-br-sm" 
                        : "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-slate-200/50 dark:border-zinc-800/50 text-slate-800 dark:text-slate-200 rounded-bl-sm"
                    )}
                  >
                    {msg.role === "user" && <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>}
                    {msg.role === "ai" && <Sparkles className="w-4 h-4 inline-block mr-2 text-amber-500 mb-0.5" />}
                    <span className="relative z-10 leading-relaxed">{msg.content}</span>
                  </div>

                  {/* Render Attachments (Documents) */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {msg.attachments.map((doc, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => {
                          setIsOpen(false);
                          router.push(doc.tipe === "Masuk" ? "/surat-masuk" : "/surat-keluar");
                        }}
                        className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer flex gap-3 group/doc"
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner",
                          doc.tipe === "Masuk" ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30" : "bg-amber-50 text-amber-600 dark:bg-amber-900/30"
                        )}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={cn("text-[10px] font-bold uppercase tracking-widest mb-0.5", doc.tipe === "Masuk" ? "text-blue-500" : "text-amber-500")}>Surat {doc.tipe}</p>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{doc.nomor_surat}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{doc.perihal}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mr-auto items-start flex flex-col max-w-[85%]">
                <div className="p-4 rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-slate-200/50 dark:border-zinc-800/50 rounded-bl-sm shadow-sm flex gap-1.5 items-center h-[42px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} className="h-2" />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-t border-slate-200/50 dark:border-zinc-800/50 shrink-0">
            <div className="relative flex items-center">
              <div className="absolute left-3 w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-emerald-500" />
              </div>
              <Input 
                type="text"
                name="chat-ai-query"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Tanya Aurora..."
                className="pl-13 pr-14 h-14 rounded-2xl bg-slate-50/80 dark:bg-zinc-900/80 border-slate-200/60 dark:border-zinc-800/60 focus-visible:ring-emerald-500 focus-visible:ring-offset-0 shadow-inner text-sm"
              />
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="absolute right-2">
                <Button 
                  size="icon" 
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white disabled:opacity-50 shadow-md shadow-emerald-500/20"
                >
                  {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                </Button>
              </motion.div>
            </div>
            <p className="text-[10px] text-center text-slate-400 dark:text-zinc-500 mt-3 font-medium">
              Aurora AI v2.0 • Data dilindungi enkripsi
            </p>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
