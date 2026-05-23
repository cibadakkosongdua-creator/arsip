"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  Mail,
  Send,
  Users,
  FileText,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";
import { getTahunAjaran } from "@/lib/constants";
import { db } from "@/lib/supabase";

const INITIAL_MONTHLY_DATA = [
  { month: "Jan", masuk: 0, keluar: 0 },
];

// ─── Types ─────────────────────────────────────────────────────────────────────

type Tab = "ikhtisar" | "surat-masuk" | "surat-keluar" | "kepegawaian";

const TABS: { key: Tab; label: string }[] = [
  { key: "ikhtisar", label: "Ikhtisar" },
  { key: "surat-masuk", label: "Surat Masuk" },
  { key: "surat-keluar", label: "Surat Keluar" },
  { key: "kepegawaian", label: "Kepegawaian" },
];

// ─── Animation helpers ─────────────────────────────────────────────────────────

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay, ease: "easeOut" as const },
});

// ─── Shared ChartCard wrapper ──────────────────────────────────────────────────

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5",
        className,
      )}
    >
      <div className="mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-slate-50 text-sm">
          {title}
        </h3>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Custom Recharts Tooltip ───────────────────────────────────────────────────

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl shadow-xl px-3 py-2.5 text-xs min-w-28">
      {label && (
        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5 pb-1.5 border-b border-slate-100 dark:border-zinc-800">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map(
          (
            p: { name: string; value: number; color?: string; fill?: string },
            i: number,
          ) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: p.color ?? p.fill ?? "#94a3b8" }}
              />
              <span className="text-muted-foreground flex-1">{p.name}:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {p.value.toLocaleString("id-ID")}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// ─── Bar color helper ──────────────────────────────────────────────────────────

function getBerkasColor(pct: number) {
  if (pct >= 90) return "#10b981";
  if (pct >= 70) return "#f59e0b";
  return "#ef4444";
}

function getBerkasTextColor(pct: number) {
  if (pct >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (pct >= 70) return "text-amber-600 dark:text-amber-400";
  return "text-red-500 dark:text-red-400";
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function LaporanPage() {
  const [activeTab, setActiveTab] = useState<Tab>("ikhtisar");
  const tahunAjaran = getTahunAjaran();
  const currentYear = new Date().getFullYear();
  
  // ── Computed Chart Constants from State ──
  // These are computed on the fly from the current state so they stay reactive

  
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState({
    monthlyData: INITIAL_MONTHLY_DATA,
    klasifikasiData: [] as { name: string; value: number; color: string }[],
    pegawaiStatus: [] as { name: string; value: number; color: string }[],
    topInstansi: [] as { instansi: string; total: number }[],
    statusMasuk: [] as { name: string; value: number; color: string }[],
    statusKeluar: [] as { name: string; value: number; color: string }[],
    keluarKlasifikasi: [] as { klasifikasi: string; total: number }[],
    berkasPegawai: [] as { nama: string; kelengkapan: number }[],
    totalSuratMasuk: 0,
    totalSuratKeluar: 0,
    totalPegawai: 0,
    totalDokumen: 0,
  });

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const [smRes, skRes, pegRes, vitRes] = await Promise.all([
        db().from("surat_masuk").select("tanggal_terima, kode_klasifikasi, asal_surat, status"),
        db().from("surat_keluar").select("tanggal_surat, kode_klasifikasi, status"),
        db().from("pegawai").select("nama, status_kepegawaian, kelengkapan_berkas"),
        db().from("arsip_vital").select("id", { count: "exact", head: true }),
      ]);
      
      const sm = smRes.data || [];
      const sk = skRes.data || [];
      const peg = pegRes.data || [];
      const totalDocs = (vitRes.count || 0) + sk.length + sm.length;

      // Compute monthly data for 12 months (Jan-Dec of current year)
      const monthly = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(currentYear, i, 1);
        return {
          month: d.toLocaleDateString("id-ID", { month: "short" }),
          yearMonth: `${currentYear}-${String(i + 1).padStart(2, "0")}`,
          masuk: 0,
          keluar: 0,
        };
      });

      sm.forEach((r: any) => {
        if (!r.tanggal_terima) return;
        const ym = r.tanggal_terima.substring(0, 7);
        const m = monthly.find((x) => x.yearMonth === ym);
        if (m) m.masuk++;
      });
      
      sk.forEach((r: any) => {
        if (!r.tanggal_surat) return;
        const ym = r.tanggal_surat.substring(0, 7);
        const m = monthly.find((x) => x.yearMonth === ym);
        if (m) m.keluar++;
      });

      // Compute Klasifikasi Surat Masuk
      const klM = [
        { name: "000 - Umum", value: 0, color: "#94a3b8" },
        { name: "421.2 - Pendidikan", value: 0, color: "#3b82f6" },
        { name: "800 - Kepegawaian", value: 0, color: "#10b981" },
        { name: "900 - Keuangan", value: 0, color: "#f59e0b" },
      ];
      sm.forEach((r: any) => {
        if (r.kode_klasifikasi === "000" || r.kode_klasifikasi === "005") klM[0].value++;
        else if (r.kode_klasifikasi === "421.2") klM[1].value++;
        else if (r.kode_klasifikasi === "800") klM[2].value++;
        else if (r.kode_klasifikasi === "900") klM[3].value++;
      });
      
      const klK = [
        { klasifikasi: "000 - Umum", total: 0 },
        { klasifikasi: "421.2 - Pend.", total: 0 },
        { klasifikasi: "800 - Kepeg.", total: 0 },
        { klasifikasi: "900 - Keu.", total: 0 },
      ];
      sk.forEach((r: any) => {
        if (r.kode_klasifikasi === "000" || r.kode_klasifikasi === "005") klK[0].total++;
        else if (r.kode_klasifikasi === "421.2") klK[1].total++;
        else if (r.kode_klasifikasi === "800") klK[2].total++;
        else if (r.kode_klasifikasi === "900") klK[3].total++;
      });

      // Compute Pegawai Status
      const ps = [
        { name: "PNS", value: 0, color: "#3b82f6" },
        { name: "PPPK", value: 0, color: "#14b8a6" },
        { name: "Honorer", value: 0, color: "#f97316" },
      ];
      peg.forEach((r: any) => {
        if (r.status_kepegawaian === "PNS") ps[0].value++;
        else if (r.status_kepegawaian === "PPPK") ps[1].value++;
        else ps[2].value++;
      });

      // Top Instansi
      const instansiMap: Record<string, number> = {};
      sm.forEach((r: any) => {
        if (r.asal_surat) {
          instansiMap[r.asal_surat] = (instansiMap[r.asal_surat] || 0) + 1;
        }
      });
      const topInstansi = Object.entries(instansiMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([instansi, total]) => ({ instansi, total }));
      if (topInstansi.length === 0) topInstansi.push({ instansi: "Belum ada data", total: 0 });

      // Status Masuk
      const statM = [
        { name: "Baru", value: 0, color: "#3b82f6" },
        { name: "Diproses", value: 0, color: "#f59e0b" },
        { name: "Selesai", value: 0, color: "#10b981" },
      ];
      sm.forEach((r: any) => {
        if (r.status === "Baru") statM[0].value++;
        else if (r.status === "Diproses") statM[1].value++;
        else statM[2].value++;
      });

      // Status Keluar
      const statK = [
        { name: "Draft", value: 0, color: "#94a3b8" },
        { name: "Terkirim", value: 0, color: "#10b981" },
      ];
      sk.forEach((r: any) => {
        if (r.status === "Terkirim") statK[1].value++;
        else statK[0].value++;
      });

      // Berkas Pegawai
      const bp = peg.map((p: any) => ({
        nama: p.nama,
        kelengkapan: p.kelengkapan_berkas || 0,
      }));

      setData({
        monthlyData: monthly,
        klasifikasiData: klM,
        pegawaiStatus: ps,
        topInstansi,
        statusMasuk: statM,
        statusKeluar: statK,
        keluarKlasifikasi: klK,
        berkasPegawai: bp,
        totalSuratMasuk: sm.length,
        totalSuratKeluar: sk.length,
        totalPegawai: peg.length,
        totalDokumen: totalDocs,
      });
      setIsLoading(false);
    })();
  }, [currentYear]);

  const handleExport = (type: "PDF" | "Excel") => {
    toast.info(
      `Fitur export ${type} akan tersedia setelah terhubung ke Supabase`,
      { duration: 4000 },
    );
  };
  
  const MASUK_PER_BULAN = data.monthlyData.map((d) => ({
    month: d.month,
    total: d.masuk,
  }));

  const KELUAR_PER_BULAN = data.monthlyData.map((d) => ({
    month: d.month,
    total: d.keluar,
  }));

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-5">
      {/* ── Page Header ── */}
      <PageHeader
        title="Laporan & Rekap"
        description={`Statistik persuratan dan kepegawaian — Tahun Ajaran ${tahunAjaran}`}
        icon={<BarChart3 size={22} />}
        iconBg="bg-blue-500/10"
        iconColor="text-blue-600"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-2 h-9 border-slate-200 dark:border-zinc-700"
              onClick={() => handleExport("PDF")}
            >
              <Download className="h-4 w-4 text-red-500" />
              <span className="hidden sm:inline">Export PDF</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-2 h-9 border-slate-200 dark:border-zinc-700"
              onClick={() => handleExport("Excel")}
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span className="hidden sm:inline">Export Excel</span>
            </Button>
          </>
        }
      />



      {/* ── Tab Navigation ── */}
      <motion.div {...fadeUp(0.1)}>
        <div className="flex gap-1 bg-slate-100 dark:bg-zinc-800/60 rounded-2xl p-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex-1 min-w-max flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                activeTab === tab.key
                  ? "bg-white dark:bg-zinc-900 text-slate-900 dark:text-slate-50 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Tab Content ── */}
      <AnimatePresence mode="wait">
        {/* ══ IKHTISAR ══════════════════════════════════════════════════════ */}
        {activeTab === "ikhtisar" && (
          <motion.div
            key="ikhtisar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  {
                    label: "Total Surat Masuk",
                    value: data.totalSuratMasuk,
                    icon: <Mail size={19} />,
                    color: "blue",
                    trend: "+15% vs tahun lalu",
                    trendUp: true,
                  },
                  {
                    label: "Total Surat Keluar",
                    value: data.totalSuratKeluar,
                    icon: <Send size={19} />,
                    color: "amber",
                    trend: "+8% vs tahun lalu",
                    trendUp: true,
                  },
                  {
                    label: "Total Pegawai",
                    value: data.totalPegawai,
                    icon: <Users size={19} />,
                    color: "emerald",
                    trend: "Stabil — 6 orang",
                    trendUp: null,
                  },
                  {
                    label: "Total Dokumen",
                    value: data.totalDokumen,
                    icon: <FileText size={19} />,
                    color: "purple",
                    trend: "Arsip aktif & vital",
                    trendUp: null,
                  },
                ] as const
              ).map((card, i) => (
                <motion.div key={card.label} {...fadeUp(i * 0.06)}>
                  <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 h-full">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-medium text-muted-foreground leading-tight">
                        {card.label}
                      </p>
                      <div
                        className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                          card.color === "blue" &&
                            "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                          card.color === "amber" &&
                            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                          card.color === "emerald" &&
                            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                          card.color === "purple" &&
                            "bg-purple-500/10 text-purple-600 dark:text-purple-400",
                        )}
                      >
                        {card.icon}
                      </div>
                    </div>
                    <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {card.value.toLocaleString("id-ID")}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      {card.trendUp !== null && (
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      )}
                      <p className="text-xs text-muted-foreground">
                        {card.trend}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Area Chart — Tren 12 Bulan */}
            <motion.div {...fadeUp(0.22)}>
              <ChartCard
                title="Tren Surat Masuk & Keluar"
                description={`Pergerakan volume surat sepanjang tahun ${currentYear}`}
              >
                <ResponsiveContainer width="100%" height={290}>
                  <AreaChart
                    data={data.monthlyData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="gradMasuk"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.18}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="gradKeluar"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#f59e0b"
                          stopOpacity={0.18}
                        />
                        <stop
                          offset="95%"
                          stopColor="#f59e0b"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      strokeOpacity={0.06}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                      formatter={(value) =>
                        value === "masuk" ? "Surat Masuk" : "Surat Keluar"
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="masuk"
                      name="masuk"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fill="url(#gradMasuk)"
                      dot={false}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="keluar"
                      name="keluar"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#gradKeluar)"
                      dot={false}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            {/* Two Pie Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Klasifikasi Pie */}
              <motion.div {...fadeUp(0.3)}>
                <ChartCard
                  title="Komposisi Surat per Klasifikasi"
                  description="Distribusi berdasarkan kode klasifikasi ANRI"
                >
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie
                        data={data.klasifikasiData}
                        cx="50%"
                        cy="45%"
                        outerRadius={82}
                        dataKey="value"
                        label={({ percent }) =>
                          `${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                        labelLine={false}
                        fontSize={11}
                      >
                        {data.klasifikasiData.map((entry, index) => (
                          <Cell key={`klas-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} surat`,
                          String(name),
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          fontSize: 12,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                        iconSize={10}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
              </motion.div>

              {/* Status Kepegawaian Donut */}
              <motion.div {...fadeUp(0.37)}>
                <ChartCard
                  title="Status Kepegawaian"
                  description="Komposisi ASN dan tenaga non-ASN"
                >
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={data.pegawaiStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        dataKey="value"
                        paddingAngle={4}
                      >
                        {data.pegawaiStatus.map((entry, index) => (
                          <Cell key={`peg-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} pegawai`,
                          String(name),
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          fontSize: 12,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 11 }}
                        iconSize={10}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Mini stat row */}
                  <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    {data.pegawaiStatus.map((s) => (
                      <div key={s.name} className="text-center">
                        <div
                          className="text-2xl font-bold"
                          style={{ color: s.color }}
                        >
                          {s.value}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                          {s.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ══ SURAT MASUK ═══════════════════════════════════════════════════ */}
        {activeTab === "surat-masuk" && (
          <motion.div
            key="surat-masuk"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {/* Bar Chart */}
            <motion.div {...fadeUp(0.05)}>
              <ChartCard
                title="Surat Masuk per Bulan"
                description={`Volume surat masuk yang diterima sepanjang tahun ${currentYear}`}
              >
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart
                    data={MASUK_PER_BULAN}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      strokeOpacity={0.06}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "rgba(59,130,246,0.06)" }}
                    />
                    <Bar
                      dataKey="total"
                      name="Surat Masuk"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            {/* Top Instansi + Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Top 5 Instansi */}
              <motion.div {...fadeUp(0.12)}>
                <ChartCard
                  title="Top 5 Instansi Pengirim"
                  description="Berdasarkan jumlah surat masuk yang diterima"
                >
                  <div className="space-y-4">
                    {data.topInstansi.map((item, i) => {
                      const pct = Math.round(
                        (item.total / (data.topInstansi[0]?.total || 1)) * 100,
                      );
                      return (
                        <div key={i}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2 leading-tight">
                              {item.instansi}
                            </span>
                            <span className="text-muted-foreground font-mono shrink-0 tabular-nums">
                              {item.total}
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-blue-500 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{
                                duration: 0.6,
                                delay: i * 0.08,
                                ease: "easeOut",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ChartCard>
              </motion.div>

              {/* Status Donut */}
              <motion.div {...fadeUp(0.18)}>
                <ChartCard
                  title="Status Surat Masuk"
                  description="Distribusi status pemrosesan surat"
                >
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={data.statusMasuk}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        dataKey="value"
                        paddingAngle={3}
                      >
                        {data.statusMasuk.map((entry, index) => (
                          <Cell key={`sm-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} surat`,
                          String(name),
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          fontSize: 12,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 11 }}
                        iconSize={10}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Stat row */}
                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    {data.statusMasuk.map((s) => (
                      <div key={s.name} className="text-center">
                        <div
                          className="text-xl font-bold tabular-nums"
                          style={{ color: s.color }}
                        >
                          {s.value}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {s.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ══ SURAT KELUAR ══════════════════════════════════════════════════ */}
        {activeTab === "surat-keluar" && (
          <motion.div
            key="surat-keluar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {/* Bar Chart */}
            <motion.div {...fadeUp(0.05)}>
              <ChartCard
                title="Surat Keluar per Bulan"
                description={`Volume surat yang dikirimkan sepanjang tahun ${currentYear}`}
              >
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart
                    data={KELUAR_PER_BULAN}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      strokeOpacity={0.06}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "rgba(245,158,11,0.06)" }}
                    />
                    <Bar
                      dataKey="total"
                      name="Surat Keluar"
                      fill="#f59e0b"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Klasifikasi Horizontal Bar */}
              <motion.div {...fadeUp(0.12)}>
                <ChartCard
                  title="Surat Keluar per Klasifikasi"
                  description="Distribusi berdasarkan kode klasifikasi ANRI"
                >
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart
                      data={data.keluarKlasifikasi}
                      layout="vertical"
                      margin={{ top: 0, right: 12, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="currentColor"
                        strokeOpacity={0.06}
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="klasifikasi"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={88}
                      />
                      <Tooltip
                        content={<CustomTooltip />}
                        cursor={{ fill: "rgba(245,158,11,0.06)" }}
                      />
                      <Bar
                        dataKey="total"
                        name="Surat"
                        fill="#f59e0b"
                        radius={[0, 6, 6, 0]}
                        maxBarSize={26}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </motion.div>

              {/* Status Donut */}
              <motion.div {...fadeUp(0.18)}>
                <ChartCard
                  title="Status Surat Keluar"
                  description="Distribusi status pengiriman surat"
                >
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={data.statusKeluar}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={76}
                        dataKey="value"
                        paddingAngle={5}
                      >
                        {data.statusKeluar.map((entry, index) => (
                          <Cell key={`sk-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} surat`,
                          String(name),
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          fontSize: 12,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 11 }}
                        iconSize={10}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Stat row */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    {data.statusKeluar.map((s) => (
                      <div key={s.name} className="text-center">
                        <div
                          className="text-2xl font-bold tabular-nums"
                          style={{ color: s.color }}
                        >
                          {s.value}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {s.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ══ KEPEGAWAIAN ═══════════════════════════════════════════════════ */}
        {activeTab === "kepegawaian" && (
          <motion.div
            key="kepegawaian"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Donut Chart */}
              <motion.div {...fadeUp(0.05)}>
                <ChartCard
                  title="Komposisi Status Kepegawaian"
                  description="Distribusi PNS, PPPK, dan Honorer"
                >
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={data.pegawaiStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={90}
                        dataKey="value"
                        paddingAngle={4}
                      >
                        {data.pegawaiStatus.map((entry, index) => (
                          <Cell key={`peg-d-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} pegawai`,
                          String(name),
                        ]}
                        contentStyle={{
                          borderRadius: 12,
                          fontSize: 12,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12 }}
                        iconSize={10}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-3 gap-3 mt-1 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    {data.pegawaiStatus.map((s) => (
                      <div key={s.name} className="text-center">
                        <div
                          className="text-2xl font-bold"
                          style={{ color: s.color }}
                        >
                          {s.value}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                          {s.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </motion.div>

              {/* Kelengkapan Progress Bars */}
              <motion.div {...fadeUp(0.12)}>
                <ChartCard
                  title="Kelengkapan Berkas Pegawai"
                  description="Persentase berkas administrasi yang telah terlengkapi"
                >
                  <div className="space-y-4 mt-1">
                    {data.berkasPegawai.map((p, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2">
                            {p.nama}
                          </span>
                          <span
                            className={cn(
                              "font-bold shrink-0 tabular-nums",
                              getBerkasTextColor(p.kelengkapan),
                            )}
                          >
                            {p.kelengkapan}%
                          </span>
                        </div>
                        <div className="h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              backgroundColor: getBerkasColor(p.kelengkapan),
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${p.kelengkapan}%` }}
                            transition={{
                              duration: 0.7,
                              delay: i * 0.07,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </motion.div>
            </div>

            {/* Kelengkapan Bar Chart */}
            <motion.div {...fadeUp(0.2)}>
              <ChartCard
                title="Kelengkapan Berkas — Grafik Batang"
                description="Perbandingan visual kelengkapan berkas antar pegawai"
              >
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart
                    data={data.berkasPegawai}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      strokeOpacity={0.06}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="nama"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "rgba(16,185,129,0.06)" }}
                    />
                    <Bar
                      dataKey="kelengkapan"
                      name="Kelengkapan"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    >
                      {data.berkasPegawai.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={getBerkasColor(entry.kelengkapan)}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="flex items-center gap-5 justify-center mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                  {[
                    { label: "Lengkap (≥90%)", color: "#10b981" },
                    { label: "Cukup (70–89%)", color: "#f59e0b" },
                    { label: "Kurang (<70%)", color: "#ef4444" },
                  ].map((l) => (
                    <div key={l.label} className="flex items-center gap-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: l.color }}
                      />
                      <span className="text-[11px] text-muted-foreground">
                        {l.label}
                      </span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
