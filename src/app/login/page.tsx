"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Particles } from "@/components/ui/particles";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { Meteors } from "@/components/ui/meteors";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowRight,
  Loader2,
  ShieldCheck,
  FileText,
  Users,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SEKOLAH } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";

// ─── Feature list for the left panel ────────────────────────────────────────

interface FeatureItem {
  icon: React.ElementType;
  text: string;
}

const FEATURES: FeatureItem[] = [
  { icon: FileText, text: "Kelola surat masuk & keluar secara digital" },
  { icon: ShieldCheck, text: "Arsip vital terenkripsi & berlapis keamanan" },
  { icon: Users, text: "Manajemen kepegawaian terpadu & real-time" },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { resolvedTheme } = useTheme();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const router = useRouter();

  // Derive particle color from theme — left panel is always dark,
  // but emerald vs white gives a subtly different feel per theme.
  const particleColor = resolvedTheme === "dark" ? "#ffffff" : "#10b981";

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email dan password wajib diisi");
      return;
    }
    setIsLoading(true);
    const toastId = toast.loading("Memverifikasi akun...");

    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      toast.dismiss(toastId);

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast.error("Email atau password salah. Silakan coba lagi.");
        } else if (error.message.includes("Email not confirmed")) {
          toast.error("Email belum dikonfirmasi. Cek inbox Anda.");
        } else {
          toast.error(error.message);
        }
        return;
      }

      toast.success("Selamat datang kembali!", {
        description: "Mengarahkan ke dashboard...",
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.dismiss(toastId);
      toast.error("Tidak bisa terhubung ke server. Periksa koneksi internet.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white dark:bg-zinc-950">
      {/* ═══════════════════════════════════════════════════════════════════
          LEFT PANEL — Dark emerald visual (desktop only)
      ════════════════════════════════════════════════════════════════════ */}
      <div className="relative hidden lg:flex w-[45%] flex-col items-center justify-center overflow-hidden bg-zinc-950">
        {/* Animated Aurora / Mesh Background */}
        <div className="absolute inset-0 bg-zinc-950 overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[100px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              x: [0, -40, 0],
              y: [0, 50, 0],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-teal-600/20 rounded-full blur-[120px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              x: [0, 30, -30, 0],
              y: [0, -20, 20, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
            className="absolute top-[30%] left-[20%] w-[400px] h-[400px] bg-emerald-400/10 rounded-full blur-[90px]"
          />
        </div>

        {/* Interactive particle field */}
        <Particles
          className="absolute inset-0 z-10"
          quantity={110}
          ease={80}
          color={particleColor}
          refresh
        />

        {/* ─── Main content ─── */}
        <div className="relative z-20 flex flex-col items-center text-center px-12 max-w-lg">
          {/* Logo mark */}
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 flex items-center justify-center drop-shadow-2xl"
          >
            <img src="/logo.png" alt="Logo" className="w-24 h-24 object-contain" />
          </motion.div>

          {/* Typing tagline */}
          <TypingAnimation
            className="text-[2.15rem] font-bold text-white mb-4 leading-tight tracking-tight"
            duration={42}
            as="h1"
          >
            Arsip Digital. Tanpa Batas.
          </TypingAnimation>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.45 }}
            className="text-emerald-100/60 text-sm leading-relaxed mb-10"
          >
            Sistem manajemen persuratan &amp; pengarsipan modern untuk{" "}
            <span className="text-emerald-300/80 font-medium">
              {SEKOLAH.nama}
            </span>
            .
          </motion.p>

          {/* Feature pills */}
          <div className="space-y-3 w-full">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.75 + i * 0.14,
                  duration: 0.38,
                  ease: "easeOut",
                }}
                className="flex items-center gap-3 bg-white/5 border border-white/10
                           rounded-xl px-4 py-3 text-left hover:bg-white/8 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <feature.icon size={15} className="text-emerald-400" />
                </div>
                <span className="text-sm text-white/80 font-medium">
                  {feature.text}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Watermark */}
        <p className="absolute bottom-6 left-0 right-0 text-center text-xs text-white/20 select-none">
          © {new Date().getFullYear()} Arsip Enterprise &middot; {SEKOLAH.nama}
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          RIGHT PANEL — Login form
      ════════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 lg:p-12 bg-slate-50 dark:bg-zinc-950 relative">
        {/* Dot grid pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60
                     bg-[radial-gradient(#e2e8f0_1px,transparent_1px)]
                     dark:bg-[radial-gradient(#27272a_1px,transparent_1px)]
                     [background-size:20px_20px]"
        />

        {/* Soft corner glow (light mode) */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none dark:hidden" />
        
        {/* Meteors Effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Meteors number={15} className="before:bg-emerald-500 dark:before:bg-emerald-400" />
        </div>

        <div className="relative z-10 w-full max-w-[380px]">
          {/* Mobile header logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:hidden flex items-center justify-center gap-3 mb-8"
          >
            <div
              className="flex items-center justify-center drop-shadow-lg"
            >
              <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            </div>
            <span className="text-2xl font-bold">
              Arsip<span className="text-emerald-500">.</span>
            </span>
          </motion.div>

          {/* ─── Glass card ─── */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-3xl rounded-3xl
                       border border-slate-200/80 dark:border-zinc-800/80
                       shadow-2xl shadow-slate-200/60 dark:shadow-none p-8 relative overflow-hidden"
          >
            <BorderBeam size={200} duration={12} delay={9} borderWidth={2} colorFrom="#10b981" colorTo="#059669" />
            
            {/* Card header */}
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Masuk ke Sistem
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Gunakan email atau NIP yang terdaftar.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email / NIP */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Email / NIP
                </Label>
                <div className="relative group">
                  <div className="absolute z-10 inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    id="email"
                    type="text"
                    placeholder="nama@sekolah.sch.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    className="h-11 rounded-xl border-slate-200 dark:border-zinc-700
                               bg-slate-50 dark:bg-zinc-800/50 pl-9
                               focus-visible:ring-emerald-500 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </Label>
                  <button
                    type="button"
                    className="text-xs font-medium text-emerald-600 hover:text-emerald-500
                               dark:text-emerald-400 dark:hover:text-emerald-300
                               transition-colors focus-visible:outline-none"
                    onClick={() =>
                      toast.info(
                        "Hubungi administrator untuk reset password.",
                        {
                          description: `Email: ${SEKOLAH.email}`,
                        },
                      )
                    }
                  >
                    Lupa sandi?
                  </button>
                </div>
                <div className="relative group">
                  <div className="absolute z-10 inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                    <Lock className="h-4 w-4" />
                  </div>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-11 rounded-xl border-slate-200 dark:border-zinc-700
                               bg-slate-50 dark:bg-zinc-800/50 pl-9 pr-10
                               focus-visible:ring-emerald-500 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-500 focus:outline-none transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 mt-2 rounded-xl bg-emerald-600 hover:bg-emerald-500
                           text-white font-semibold
                           shadow-lg shadow-emerald-500/20
                           transition-all duration-200 group"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Masuk Sekarang
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          </motion.div>

          {/* Footer disclaimer */}
          <p className="text-center text-xs text-muted-foreground mt-5">
            Sistem tertutup &middot; Hanya Guru &amp; Tenaga Kependidikan
          </p>
        </div>
      </div>
    </div>
  );
}
