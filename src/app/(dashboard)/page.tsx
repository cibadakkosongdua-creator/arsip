"use client";

import { motion } from "motion/react";
import {
  Mail,
  Send,
  Users,
  AlertCircle,
  TrendingUp,
  Printer,
  ArrowRight,
  Clock,
  ChevronRight,
  FileText,
  Sparkles,
  Calendar,
  Zap,
  GitBranch,
  Library,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Area, AreaChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BorderBeam } from "@/components/ui/border-beam";
import { Meteors } from "@/components/ui/meteors";
import { BlurFade } from "@/components/ui/blur-fade";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { Particles } from "@/components/ui/particles";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { SEKOLAH, formatTanggalID } from "@/lib/constants";
import { StatusBadge } from "@/components/shared/status-badge";
import { db } from "@/lib/supabase";
import type { AktivitasTerbaru, DashboardStats } from "@/lib/types";
import { DashboardHeatmap } from "@/components/dashboard/heatmap";
import { useConfetti } from "@/hooks/use-confetti";
import { useTheme } from "next-themes";
import { TourButton } from "@/components/dashboard/tour";
import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { DisposisiFlow } from "@/components/dashboard/disposisi-flow";

// ─── Chart data & config ──────────────────────────────────────────────────────

// Will be generated dynamically in state

const chartConfig = {
  masuk: { label: "Surat Masuk", color: "#10b981" },
  keluar: { label: "Surat Keluar", color: "#f59e0b" },
} satisfies ChartConfig;

// ─── Aurora Hero Banner ───────────────────────────────────────────────────────
function AuroraHero({ stats, isLoading }: { stats: DashboardStats | null; isLoading: boolean }) {
  const { resolvedTheme } = useTheme();
  const { fire } = useConfetti();
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hour = time.getHours();
  const greeting = hour < 11 ? "Selamat Pagi" : hour < 15 ? "Selamat Siang" : hour < 18 ? "Selamat Sore" : "Selamat Malam";
  const greetEmoji = hour < 11 ? "🌅" : hour < 15 ? "☀️" : hour < 18 ? "🌤️" : "🌙";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 dark:from-emerald-900 dark:via-teal-900 dark:to-cyan-950 p-0.5 shadow-2xl shadow-emerald-500/20"
    >
      {/* Inner content */}
      <div className="relative overflow-hidden rounded-[calc(1.5rem-2px)] bg-gradient-to-br from-emerald-600/95 via-teal-600/95 to-cyan-700/95 dark:from-zinc-950/98 dark:via-zinc-950/98 dark:to-zinc-900/98 px-6 py-7 md:px-8 md:py-8">
        
        {/* Animated particles layer */}
        <Particles
          className="absolute inset-0 z-0"
          quantity={60}
          staticity={40}
          color={resolvedTheme === "dark" ? "#34d399" : "#ffffff"}
          ease={100}
          size={0.5}
        />

        {/* Animated gradient orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 dark:bg-emerald-500/10 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-12 -left-12 w-56 h-56 rounded-full bg-teal-300/20 dark:bg-teal-500/10 blur-3xl pointer-events-none"
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left */}
          <div className="space-y-2">
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest bg-gradient-to-r from-emerald-400 via-teal-200 to-emerald-400 bg-[length:200%_auto] text-transparent bg-clip-text animate-[shimmer_3s_linear_infinite]"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Sistem Arsip Digital Enterprise
              </motion.div>

              <TypingAnimation
                className="text-3xl md:text-4xl font-bold tracking-tight text-left text-white dark:text-slate-50 leading-tight mt-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                duration={35}
              >
                {`${greeting}, ${greetEmoji} Admin!`}
              </TypingAnimation>
              <style dangerouslySetInnerHTML={{__html: `
                @keyframes shimmer {
                  0% { background-position: 0% center; }
                  100% { background-position: -200% center; }
                }
              `}} />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-white/70 dark:text-slate-400 text-sm"
            >
              {SEKOLAH.nama} — {mounted ? new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "..."}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-2 pt-1"
            >
              <button
                onClick={() => { fire("celebrate"); router.push("/surat-masuk"); }}
                className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all border border-white/20 dark:border-emerald-400/20"
              >
                <Mail className="w-3 h-3" /> Surat Masuk
              </button>
              <button
                onClick={() => router.push("/generator")}
                className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all border border-white/20 dark:border-emerald-400/20"
              >
                <Zap className="w-3 h-3" /> Generator
              </button>
              <button
                onClick={() => router.push("/kepegawaian")}
                className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all border border-white/20 dark:border-emerald-400/20"
              >
                <Users className="w-3 h-3" /> Kepegawaian
              </button>
              <button
                onClick={() => router.push("/arsip-vital")}
                className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all border border-white/20 dark:border-emerald-400/20"
              >
                <Library className="w-3 h-3" /> Arsip Vital
              </button>
            </motion.div>
          </div>

          {/* Right — Live clock + mini stats */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-end gap-3 shrink-0"
          >
            {/* Live clock */}
            <div className="text-right">
              <motion.p
                key={time.getSeconds()}
                initial={{ opacity: 0.6 }}
                animate={{ opacity: 1 }}
                className="text-4xl font-bold tabular-nums text-white dark:text-emerald-300 font-mono tracking-tight"
              >
                {mounted ? time.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "00.00.00"}
              </motion.p>
              <p className="text-white/60 dark:text-slate-500 text-xs mt-0.5">
                {mounted ? new Date().toLocaleDateString("id-ID", { weekday: "long" }) : "..." }, WIB
              </p>
            </div>

            {/* Quick stats row */}
            <div className="flex gap-3 w-full max-w-[200px] md:max-w-none">
              {[
                { label: "Surat", value: (stats?.total_surat_masuk ?? 0) + (stats?.total_surat_keluar ?? 0), icon: FileText },
                { label: "Pegawai", value: stats?.total_pegawai ?? 0, icon: Users },
              ].map((item) => (
                <div key={item.label} className="flex-1 min-w-[80px] text-center bg-white/10 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/10 flex flex-col justify-center">
                  <p className="text-xl font-bold text-white dark:text-emerald-300 tabular-nums">
                    {isLoading ? "—" : <NumberTicker value={item.value} />}
                  </p>
                  <p className="text-white/60 dark:text-slate-500 text-[10px] font-medium mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Dashboard page ──────────────────────────────────────────────────────────


// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const semester =
    new Date().getMonth() < 6 ? "Semester Ganjil" : "Semester Genap";

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [aktivitas, setAktivitas] = useState<AktivitasTerbaru[]>([]);
  const [chartData, setChartData] = useState<{ month: string; masuk: number; keluar: number }[]>([]);
  const [trendPercent, setTrendPercent] = useState<number>(0);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    (async () => {
      setIsLoadingStats(true);
      const [statsRes, aktRes, smRes, skRes] = await Promise.all([
        db().from("vw_dashboard_stats").select("*").single(),
        db().from("vw_aktivitas_terbaru").select("*").limit(6),
        db().from("surat_masuk").select("tanggal_terima"),
        db().from("surat_keluar").select("tanggal_surat"),
      ]);

      if (statsRes.data) setStats(statsRes.data as DashboardStats);
      if (aktRes.data?.length) setAktivitas(aktRes.data as AktivitasTerbaru[]);
      else setAktivitas([]);

      // Build dynamic chart data (last 6 months)
      const months: { month: string; yearMonth: string; masuk: number; keluar: number }[] = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          month: d.toLocaleDateString("id-ID", { month: "short" }),
          yearMonth: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
          masuk: 0,
          keluar: 0,
        });
      }

      if (smRes.data) {
        smRes.data.forEach((sm: any) => {
          if (!sm.tanggal_terima) return;
          const ym = sm.tanggal_terima.substring(0, 7);
          const m = months.find((x) => x.yearMonth === ym);
          if (m) m.masuk++;
        });
      }

      if (skRes.data) {
        skRes.data.forEach((sk: any) => {
          if (!sk.tanggal_surat) return;
          const ym = sk.tanggal_surat.substring(0, 7);
          const m = months.find((x) => x.yearMonth === ym);
          if (m) m.keluar++;
        });
      }

      setChartData(months.map(({ month, masuk, keluar }) => ({ month, masuk, keluar })));

      // Calculate trend
      const prevTotal = months[4].masuk + months[4].keluar;
      const currTotal = months[5].masuk + months[5].keluar;
      let trend = 0;
      if (prevTotal > 0) trend = ((currTotal - prevTotal) / prevTotal) * 100;
      else if (currTotal > 0) trend = 100;
      setTrendPercent(trend);

      setIsLoadingStats(false);
    })();
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-10">

      {/* ─── Aurora Hero Banner ─────────────────────────────────────────────── */}
      <div data-tour="aurora-hero">
        <AuroraHero stats={stats} isLoading={isLoadingStats} />
      </div>

      {/* Tour Button */}
      <div className="flex justify-end -mt-2">
        <TourButton />
      </div>
      {/* ─── Stat Cards ────────────────────────────────────────────────────── */}
      {isLoadingStats && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200/60 dark:border-blue-800/30 text-xs text-blue-700 dark:text-blue-400">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
          Memuat data dari database...
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 — Surat Masuk */}
        <BlurFade delay={0.1} inView className="h-full">
          <Card
            onClick={() => router.push("/surat-masuk")}
            className="relative overflow-hidden h-full cursor-pointer group
                       border-slate-200/50 dark:border-zinc-800/50
                       bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
                       transition-all duration-300 hover:-translate-y-0.5
                       hover:shadow-xl hover:shadow-emerald-500/8"
          >
            <BorderBeam
              size={110}
              duration={11}
              delay={0}
              colorFrom="#34d399"
              colorTo="#059669"
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Total Surat Masuk
              </CardTitle>
              <div
                className="w-10 h-10 rounded-full bg-emerald-500/10
                              flex items-center justify-center text-emerald-600 dark:text-emerald-400
                              shadow-inner group-hover:scale-110 transition-transform shrink-0"
              >
                <Mail size={18} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold tracking-tight">
                <NumberTicker value={stats?.total_surat_masuk ?? 0} />
              </div>
              <p className="text-sm mt-2 flex items-center gap-1.5 text-muted-foreground">
                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md font-semibold text-xs">
                  +{stats?.surat_masuk_bulan_ini ?? 0}
                </span>
                bulan ini
              </p>
              {chartData.length > 0 && (
                <div className="absolute bottom-0 right-0 w-32 h-16 opacity-30 pointer-events-none">
                  <AreaChart width={128} height={64} data={chartData}>
                    <defs>
                      <linearGradient id="colorMasuk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="masuk" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMasuk)" />
                  </AreaChart>
                </div>
              )}
            </CardContent>
          </Card>
        </BlurFade>

        {/* Card 2 — Surat Keluar */}
        <BlurFade delay={0.17} inView className="h-full">
          <Card
            onClick={() => router.push("/surat-keluar")}
            className="relative overflow-hidden h-full cursor-pointer group
                       border-slate-200/50 dark:border-zinc-800/50
                       bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
                       transition-all duration-300 hover:-translate-y-0.5
                       hover:shadow-xl hover:shadow-amber-500/8"
          >
            <BorderBeam
              size={110}
              duration={11}
              delay={3}
              colorFrom="#fbbf24"
              colorTo="#d97706"
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Total Surat Keluar
              </CardTitle>
              <div
                className="w-10 h-10 rounded-full bg-amber-500/10
                              flex items-center justify-center text-amber-600 dark:text-amber-400
                              shadow-inner group-hover:scale-110 transition-transform shrink-0"
              >
                <Send size={18} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold tracking-tight">
                <NumberTicker value={stats?.total_surat_keluar ?? 0} />
              </div>
              <p className="text-sm mt-2 flex items-center gap-1.5 text-muted-foreground">
                <span className="text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md font-semibold text-xs">
                  +{stats?.surat_keluar_hari_ini ?? 0}
                </span>
                hari ini
              </p>
              {chartData.length > 0 && (
                <div className="absolute bottom-0 right-0 w-32 h-16 opacity-30 pointer-events-none">
                  <AreaChart width={128} height={64} data={chartData}>
                    <defs>
                      <linearGradient id="colorKeluar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="keluar" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorKeluar)" />
                  </AreaChart>
                </div>
              )}
            </CardContent>
          </Card>
        </BlurFade>

        {/* Card 3 — Perlu Disposisi (accent / highlighted) */}
        <BlurFade delay={0.24} inView className="h-full">
          <Card
            onClick={() => router.push("/surat-masuk")}
            className="relative overflow-hidden h-full cursor-pointer group
                       border-emerald-200/60 dark:border-emerald-800/40
                       bg-gradient-to-br from-emerald-50 to-emerald-100/60
                       dark:from-emerald-950/40 dark:to-emerald-900/20
                       transition-all duration-300 hover:-translate-y-0.5
                       hover:shadow-xl hover:shadow-emerald-500/20"
          >
            <BorderBeam
              size={130}
              duration={8}
              delay={6}
              colorFrom="#10b981"
              colorTo="#047857"
            />
            {/* Decorative glow */}
            <div className="absolute -right-5 -top-5 w-28 h-28 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle
                className="text-xs font-bold uppercase tracking-wider
                                    text-emerald-800 dark:text-emerald-300"
              >
                Perlu Disposisi
              </CardTitle>
              <div
                className="w-10 h-10 rounded-full bg-emerald-500
                              flex items-center justify-center text-white
                              shadow-lg shadow-emerald-500/40
                              group-hover:scale-110 transition-transform shrink-0"
              >
                <AlertCircle size={18} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold tracking-tight text-emerald-800 dark:text-emerald-300">
                <NumberTicker value={stats?.perlu_disposisi ?? 0} />
              </div>
              <p className="text-sm mt-2 font-medium text-emerald-700/80 dark:text-emerald-400/80">
                Tindakan segera diperlukan
              </p>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Card 4 — SK Aktif */}
        <BlurFade delay={0.31} inView className="h-full">
          <Card
            onClick={() => router.push("/arsip-sk")}
            className="relative overflow-hidden h-full cursor-pointer group
                       border-slate-200/50 dark:border-zinc-800/50
                       bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
                       transition-all duration-300 hover:-translate-y-0.5
                       hover:shadow-xl hover:shadow-purple-500/8"
          >
            <BorderBeam
              size={110}
              duration={11}
              delay={9}
              colorFrom="#a855f7"
              colorTo="#7e22ce"
            />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                SK Aktif
              </CardTitle>
              <div
                className="w-10 h-10 rounded-full bg-purple-500/10
                              flex items-center justify-center text-purple-600 dark:text-purple-400
                              shadow-inner group-hover:scale-110 transition-transform shrink-0"
              >
                <Users size={18} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold tracking-tight">
                <NumberTicker value={stats?.sk_aktif ?? 0} />
              </div>
              <p className="text-sm mt-2 text-muted-foreground">
                SK Tugas &amp; Panitia
              </p>
            </CardContent>
          </Card>
        </BlurFade>
      </div>

      {/* ─── Area Chart + Aksi Cepat ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
        {/* Area Chart */}
        <BlurFade
          delay={0.38}
          inView
          className="col-span-1 lg:col-span-4 h-full"
        >
          <Card
            className="h-full border-slate-200/50 dark:border-zinc-800/50
                           shadow-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-bold">
                    Grafik Lalu Lintas Surat
                  </CardTitle>
                  <CardDescription className="mt-0.5 text-sm">
                    Tren surat masuk vs. keluar — 6 bulan terakhir
                  </CardDescription>
                </div>
                <div
                  className="w-10 h-10 rounded-full bg-emerald-500/10 shrink-0
                                flex items-center justify-center
                                text-emerald-600 dark:text-emerald-400"
                >
                  <TrendingUp size={18} />
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <ChartContainer config={chartConfig} className="h-[230px] w-full">
                <AreaChart
                  accessibilityLayer
                  data={chartData}
                  margin={{ left: 8, right: 8, top: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillMasuk" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-masuk)"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-masuk)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient id="fillKeluar" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-keluar)"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-keluar)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    className="text-xs"
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Area
                    dataKey="masuk"
                    type="natural"
                    fill="url(#fillMasuk)"
                    fillOpacity={1}
                    stroke="var(--color-masuk)"
                    strokeWidth={2.5}
                  />
                  <Area
                    dataKey="keluar"
                    type="natural"
                    fill="url(#fillKeluar)"
                    fillOpacity={1}
                    stroke="var(--color-keluar)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>

            <CardFooter className="pt-0 pb-5">
              <div className="flex w-full items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {trendPercent >= 0 ? "Naik" : "Turun"} {Math.abs(trendPercent).toFixed(1)}% bulan ini
                </span>
                <span className="text-muted-foreground text-xs">
                  {`${semester} ${currentYear}`}
                </span>
              </div>
            </CardFooter>
          </Card>
        </BlurFade>

        {/* Aksi Cepat — Meteor card */}
        <BlurFade
          delay={0.46}
          inView
          className="col-span-1 lg:col-span-3 h-full"
        >
          <Card
            className="h-full relative overflow-hidden flex flex-col
                           border-emerald-900/50
                           bg-gradient-to-br from-zinc-900 to-emerald-950
                           text-white shadow-2xl shadow-emerald-900/20"
          >
            {/* Magic UI Meteors */}
            <Meteors number={28} />

            {/* Ambient glows */}
            <div
              className="absolute top-0 right-0 w-56 h-56 bg-emerald-500/10 rounded-full
                            blur-3xl translate-x-16 -translate-y-16 pointer-events-none"
            />
            <div
              className="absolute bottom-0 left-0 w-44 h-44 bg-emerald-700/10 rounded-full
                            blur-3xl -translate-x-10 translate-y-10 pointer-events-none"
            />

            <CardHeader className="relative z-10 pb-3">
              <CardTitle className="text-xl font-bold text-emerald-50">
                Aksi Cepat
              </CardTitle>
              <CardDescription className="text-emerald-200/60 text-sm">
                Pintasan untuk tugas harian
              </CardDescription>
            </CardHeader>

            <CardContent className="relative z-10 flex flex-col gap-3 flex-1 pb-6">
              {/* Primary CTA */}
              <Button
                onClick={() => router.push("/surat-masuk")}
                className="w-full justify-start gap-3 h-14 rounded-xl font-semibold
                           bg-white hover:bg-emerald-50 text-emerald-950
                           shadow-lg shadow-emerald-900/40
                           transition-all hover:scale-[1.02] border-none"
              >
                <span
                  className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700
                                  flex items-center justify-center shrink-0"
                >
                  <Mail size={16} />
                </span>
                Catat Surat Masuk
              </Button>

              {/* Secondary CTAs */}
              {[
                {
                  href: "/surat-keluar",
                  icon: Send,
                  label: "Buat Surat Keluar",
                  comingSoon: false,
                },
                {
                  href: "/generator",
                  icon: Printer,
                  label: "Generate SK Tugas",
                  comingSoon: false,
                },
                {
                  href: "/laporan",
                  icon: FileText,
                  label: "Laporan",
                  comingSoon: true,
                },
              ].map((action) => (
                <Button
                  key={action.href}
                  variant="outline"
                  onClick={() => !action.comingSoon && router.push(action.href)}
                  disabled={action.comingSoon}
                  className="w-full justify-start gap-3 h-14 rounded-xl font-semibold
                             border-emerald-700/50 bg-emerald-900/40
                             hover:bg-emerald-800/60 hover:text-white
                             text-emerald-50 backdrop-blur-md
                             transition-all hover:scale-[1.02]
                             disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  <span
                    className="w-8 h-8 rounded-lg bg-emerald-800/80 text-emerald-300
                                    flex items-center justify-center shrink-0"
                  >
                    <action.icon size={16} />
                  </span>
                  <span className="flex-1 text-left">{action.label}</span>
                  {action.comingSoon && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-800 text-emerald-300 shrink-0">
                      Segera Hadir
                    </span>
                  )}
                </Button>
              ))}
            </CardContent>
          </Card>
        </BlurFade>

      </div>

      {/* ─── Recent Activity ────────────────────────────────────────────────── */}
      <BlurFade delay={0.54} inView>
        <Card
          className="border-slate-200/50 dark:border-zinc-800/50
                         shadow-md bg-white/90 dark:bg-zinc-900/90
                         backdrop-blur-2xl overflow-hidden"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-bold">
                  Aktivitas Surat Terbaru
                </CardTitle>
              </div>
              <CardDescription className="text-sm">
                Dokumen yang baru saja diproses oleh Tata Usaha.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:flex items-center gap-1.5 rounded-lg h-8 text-xs"
              onClick={() => router.push("/surat-masuk")}
            >
              Lihat Semua
              <ChevronRight size={13} />
            </Button>
          </CardHeader>

          {/* Activity items */}
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {aktivitas.length === 0 && !isLoadingStats ? (
                <div className="px-6 py-12 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Belum ada aktivitas persuratan</p>
                  <p className="text-xs text-muted-foreground mt-1">Surat masuk dan surat keluar akan muncul di sini.</p>
                </div>
              ) : (
                aktivitas.map((item, i) => {
                  const isMasuk = item.jenis === "masuk";

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.58 + i * 0.07,
                        duration: 0.32,
                        ease: "easeOut",
                      }}
                      onClick={() =>
                        router.push(isMasuk ? "/surat-masuk" : "/surat-keluar")
                      }
                      className="flex items-center gap-4 px-6 py-4
                               hover:bg-slate-50 dark:hover:bg-zinc-800/50
                               transition-colors cursor-pointer group"
                    >
                      {/* Jenis icon */}
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${isMasuk
                            ? "bg-gradient-to-br from-blue-400 to-blue-600 text-white"
                            : "bg-gradient-to-br from-amber-400 to-amber-600 text-white"
                          }`}
                      >
                        {isMasuk ? <Mail size={18} /> : <Send size={18} />}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold text-sm text-slate-900 dark:text-slate-50
                                    truncate group-hover:text-emerald-600
                                    dark:group-hover:text-emerald-400 transition-colors"
                        >
                          {item.perihal}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-xs text-muted-foreground font-mono tracking-tight">
                            {item.nomor}
                          </span>
                          <span className="text-muted-foreground/40 hidden sm:inline">
                            &middot;
                          </span>
                          <span className="text-xs text-muted-foreground hidden sm:flex items-center gap-1">
                            <Clock size={10} className="shrink-0" />
                            {formatTanggalID(item.tanggal, {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <StatusBadge status={item.status} className="text-xs" />
                        <Badge
                          variant="outline"
                          className={`text-xs px-2 py-0.5 border ${isMasuk
                              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200/50 dark:border-blue-800/50"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/50"
                            }`}
                        >
                          {isMasuk ? "Masuk" : "Keluar"}
                        </Badge>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </CardContent>

          <CardFooter
            className="border-t border-slate-100 dark:border-zinc-800
                                  bg-slate-50/50 dark:bg-zinc-900/30 py-3"
          >
            <Button
              variant="ghost"
              size="sm"
              className="mx-auto text-xs text-muted-foreground
                         hover:text-emerald-600 dark:hover:text-emerald-400
                         flex items-center gap-1.5 h-8"
              onClick={() => router.push("/surat-masuk")}
            >
              Lihat semua aktivitas
              <ArrowRight size={12} />
            </Button>
          </CardFooter>
        </Card>
      </BlurFade>

      {/* ─── Bottom Section (Grid) ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* ─── Activity Timeline ───────────────────────────────────────────── */}
        <BlurFade delay={0.55} inView>
          <Card className="h-full border-slate-200/50 dark:border-zinc-800/50 shadow-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold">Aktivitas Terbaru</CardTitle>
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 text-muted-foreground">
                  <Clock className="w-3 h-3 mr-1" /> Real-time
                </Badge>
              </div>
              <CardDescription className="text-sm">
                Log otomatis semua aktivitas yang dilakukan di portal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityTimeline maxItems={5} />
            </CardContent>
          </Card>
        </BlurFade>

        {/* ─── Disposisi Flow ───────────────────────────────────────────── */}
        <BlurFade delay={0.65} inView>
          <Card className="h-full border-slate-200/50 dark:border-zinc-800/50 shadow-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold">Alur Disposisi Aktif</CardTitle>
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 text-amber-600 dark:text-amber-400 border-amber-200 bg-amber-50 dark:bg-amber-950/30">
                  <GitBranch className="w-3 h-3 mr-1" /> Monitoring
                </Badge>
              </div>
              <CardDescription className="text-sm">
                Visualisasi aliran dokumen yang sedang diproses (Surat No. 005/SM)
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-4 pt-2">
              <DisposisiFlow />
            </CardContent>
          </Card>
        </BlurFade>
      </div>
    </div>
  );
}
