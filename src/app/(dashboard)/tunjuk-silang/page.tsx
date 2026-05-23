"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  GitMerge,
  ExternalLink,
  Mail,
  Send,
  FileText,
  Briefcase,
  Info,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { SearchFilterBar } from "@/components/shared/search-filter-bar";
import { cn } from "@/lib/utils";
import { db } from "@/lib/supabase";

// ─── Types ─────────────────────────────────────────────────────────────────────

type NodeColor = "blue" | "amber" | "purple" | "indigo";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  title: string;
  nomor: string;
  meta: string;
  color: NodeColor;
  icon: React.ElementType;
  description?: string;
}



// ─── Color maps ────────────────────────────────────────────────────────────────

const COLOR_MAP: Record<
  NodeColor,
  {
    border: string;
    badgeBg: string;
    badgeText: string;
    iconBg: string;
    iconText: string;
    hoverBorder: string;
    dot: string;
    glow: string;
    labelDot: string;
  }
> = {
  blue: {
    border: "border-l-blue-500",
    badgeBg: "bg-blue-500/10 dark:bg-blue-500/15",
    badgeText: "text-blue-700 dark:text-blue-300",
    iconBg: "bg-blue-500/10 dark:bg-blue-900/30",
    iconText: "text-blue-600 dark:text-blue-400",
    hoverBorder: "hover:border-l-blue-600 hover:shadow-blue-500/10",
    dot: "bg-blue-500",
    glow: "hover:shadow-blue-500/15",
    labelDot: "bg-blue-500",
  },
  amber: {
    border: "border-l-amber-500",
    badgeBg: "bg-amber-500/10 dark:bg-amber-500/15",
    badgeText: "text-amber-700 dark:text-amber-300",
    iconBg: "bg-amber-500/10 dark:bg-amber-900/30",
    iconText: "text-amber-600 dark:text-amber-400",
    hoverBorder: "hover:border-l-amber-600 hover:shadow-amber-500/10",
    dot: "bg-amber-500",
    glow: "hover:shadow-amber-500/15",
    labelDot: "bg-amber-500",
  },
  purple: {
    border: "border-l-purple-500",
    badgeBg: "bg-purple-500/10 dark:bg-purple-500/15",
    badgeText: "text-purple-700 dark:text-purple-300",
    iconBg: "bg-purple-500/10 dark:bg-purple-900/30",
    iconText: "text-purple-600 dark:text-purple-400",
    hoverBorder: "hover:border-l-purple-600 hover:shadow-purple-500/10",
    dot: "bg-purple-500",
    glow: "hover:shadow-purple-500/15",
    labelDot: "bg-purple-500",
  },
  indigo: {
    border: "border-l-indigo-500",
    badgeBg: "bg-indigo-500/10 dark:bg-indigo-500/15",
    badgeText: "text-indigo-700 dark:text-indigo-300",
    iconBg: "bg-indigo-500/10 dark:bg-indigo-900/30",
    iconText: "text-indigo-600 dark:text-indigo-400",
    hoverBorder: "hover:border-l-indigo-600 hover:shadow-indigo-500/10",
    dot: "bg-indigo-500",
    glow: "hover:shadow-indigo-500/15",
    labelDot: "bg-indigo-500",
  },
};

// ─── Legend ────────────────────────────────────────────────────────────────────

const LEGEND_ITEMS = [
  { color: "bg-blue-500", label: "Surat Masuk (Akar)" },
  { color: "bg-amber-500", label: "Surat Keluar (Balasan)" },
  { color: "bg-purple-500", label: "Surat Keputusan" },
  { color: "bg-indigo-500", label: "SPPD / Perjalanan Dinas" },
];

// ─── Node Card ─────────────────────────────────────────────────────────────────

interface NodeCardProps {
  node: GraphNode;
  delay: number;
  wide?: boolean;
}

function NodeCard({ node, delay, wide = false }: NodeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const c = COLOR_MAP[node.color];
  const Icon = node.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(wide ? "w-full max-w-xl" : "flex-1 min-w-0")}
    >
      <Card
        className={cn(
          "border-l-4 border border-slate-200 dark:border-zinc-800",
          "bg-white dark:bg-zinc-900/90",
          "shadow-md hover:shadow-lg transition-all duration-300",
          "hover:scale-[1.01] cursor-default",
          c.border,
          c.glow,
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                c.iconBg,
                c.iconText,
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Row: label badge + external link */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      "inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full",
                      c.badgeBg,
                      c.badgeText,
                    )}
                  >
                    {node.label}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">
                    {node.type}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {node.description && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setExpanded((v) => !v)}
                      className="h-6 w-6 rounded-md text-muted-foreground hover:text-foreground"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toast.info("Buka dokumen: " + node.nomor)}
                    className="h-6 w-6 rounded-md text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Title */}
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 leading-snug mb-1.5">
                {node.title}
              </h3>

              {/* Nomor + meta */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <p className="text-[11px] font-mono text-muted-foreground">
                  No: {node.nomor}
                </p>
                <span className="text-muted-foreground/40 text-[10px] hidden sm:inline">
                  ·
                </span>
                <p className="text-[11px] text-muted-foreground">{node.meta}</p>
              </div>

              {/* Expandable description */}
              {expanded && node.description && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-muted-foreground mt-2 pt-2 border-t border-slate-100 dark:border-zinc-800 leading-relaxed"
                >
                  {node.description}
                </motion.p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Connector components ──────────────────────────────────────────────────────

function VerticalConnector({ long = false }: { long?: boolean }) {
  return (
    <div className="flex justify-center">
      <div
        className={cn(
          "w-px bg-linear-to-b from-slate-300 to-slate-200 dark:from-zinc-600 dark:to-zinc-700",
          long ? "h-12" : "h-8",
        )}
      />
    </div>
  );
}

function BranchConnector() {
  return (
    <>
      {/* Top vertical drop */}
      <div className="flex justify-center">
        <div className="w-px h-6 bg-slate-300 dark:bg-zinc-600" />
      </div>
      {/* Horizontal fork bar */}
      <div className="relative flex justify-center">
        <div className="absolute top-0 w-1/2 sm:w-[45%] h-px bg-slate-300 dark:bg-zinc-600" />
        <div className="w-px h-6 bg-slate-300 dark:bg-zinc-600" />
      </div>
      {/* Two drop legs */}
      <div className="flex justify-between px-[25%] sm:px-[22.5%]">
        <div className="w-px h-6 bg-slate-300 dark:bg-zinc-600" />
        <div className="w-px h-6 bg-slate-300 dark:bg-zinc-600" />
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TunjukSilangPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const [sm, sk, skep, sppd] = await Promise.all([
        db().from("surat_masuk").select("*").order("tanggal_terima", { ascending: false }).limit(1).maybeSingle(),
        db().from("surat_keluar").select("*").order("tanggal_surat", { ascending: false }).limit(1).maybeSingle(),
        db().from("arsip_sk").select("*").order("tanggal_ditetapkan", { ascending: false }).limit(1).maybeSingle(),
        db().from("sppd").select("*").order("tanggal_berangkat", { ascending: false }).limit(1).maybeSingle()
      ]);

      const n: GraphNode[] = [];
      if (sm.data) {
        n.push({
          id: "node-1", label: "Akar Utama", type: "Surat Masuk", title: sm.data.perihal, nomor: sm.data.nomor_surat, meta: `Diterima: ${sm.data.tanggal_terima}`, color: "blue", icon: Mail, description: "Dokumen masuk terbaru."
        });
      } else {
        n.push({ id: "node-1", label: "Akar Utama", type: "Surat Masuk", title: "Belum Ada Surat Masuk", nomor: "-", meta: "-", color: "blue", icon: Mail, description: "Data tidak tersedia." });
      }

      if (sk.data) {
        n.push({
          id: "node-2", label: "Tindak Lanjut 1", type: "Surat Keluar", title: sk.data.perihal, nomor: sk.data.nomor_surat, meta: `Dikirim: ${sk.data.tanggal_surat}`, color: "amber", icon: Send, description: "Dokumen keluar terbaru."
        });
      } else {
        n.push({ id: "node-2", label: "Tindak Lanjut 1", type: "Surat Keluar", title: "Belum Ada Surat Keluar", nomor: "-", meta: "-", color: "amber", icon: Send, description: "Data tidak tersedia." });
      }

      if (skep.data) {
        n.push({
          id: "node-3", label: "Tindak Lanjut 2A", type: "Surat Keputusan", title: skep.data.tentang, nomor: skep.data.nomor_sk, meta: `Ditetapkan: ${skep.data.tanggal_ditetapkan}`, color: "purple", icon: FileText, description: "SK terbaru."
        });
      } else {
        n.push({ id: "node-3", label: "Tindak Lanjut 2A", type: "Surat Keputusan", title: "Belum Ada SK", nomor: "-", meta: "-", color: "purple", icon: FileText, description: "Data tidak tersedia." });
      }

      if (sppd.data) {
        n.push({
          id: "node-4", label: "Tindak Lanjut 2B", type: "SPPD", title: sppd.data.keperluan || sppd.data.tujuan || "-", nomor: sppd.data.kode_sppd || "-", meta: `Perjalanan: ${sppd.data.tanggal_berangkat}`, color: "indigo", icon: Briefcase, description: "SPPD terbaru."
        });
      } else {
        n.push({ id: "node-4", label: "Tindak Lanjut 2B", type: "SPPD", title: "Belum Ada SPPD", nomor: "-", meta: "-", color: "indigo", icon: Briefcase, description: "Data tidak tersedia." });
      }

      setNodes(n);
      setIsLoading(false);
    }
    loadData();
  }, []);

  const filteredNodes = nodes.filter(
    (n) =>
      searchTerm.trim() === "" ||
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.nomor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.type.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const isFiltered = searchTerm.trim() !== "";
  const noResults = isFiltered && filteredNodes.length === 0;

  // Static graph destructure — mapping fetched array
  const root = nodes[0] || null;
  const response = nodes[1] || null;
  const skNode = nodes[2] || null;
  const sppdNode = nodes[3] || null;

  return (
    <div className="flex flex-col gap-7 max-w-4xl mx-auto w-full pb-12">
      {/* ── Header ── */}
      <PageHeader
        title="Tunjuk Silang Arsip"
        description="Cross-Reference Graph — Peta visual keterkaitan antar dokumen."
        icon={<GitMerge className="h-6 w-6" />}
        iconBg="bg-violet-500/10"
        iconColor="text-violet-600"
      />

      {/* ── Search Bar ── */}
      <SearchFilterBar
        placeholder="Cari nomor atau judul dokumen akar..."
        value={searchTerm}
        onChange={setSearchTerm}
        accentColor="focus-visible:ring-violet-500"
        rightSlot={
          isFiltered ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchTerm("")}
              className="h-11 rounded-xl border-slate-200 dark:border-zinc-800 gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </Button>
          ) : undefined
        }
      />

      {/* ── Legend ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="flex flex-wrap gap-4 px-1"
      >
        {LEGEND_ITEMS.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <div
              className={cn("w-2.5 h-2.5 rounded-full shrink-0", item.color)}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </motion.div>

      {/* ── Graph Container ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="relative rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-white/60 dark:bg-zinc-950/60 backdrop-blur-md shadow-xl p-6 sm:p-10"
      >
        {/* Subtle background grid pattern */}
        <div
          className="absolute inset-0 rounded-2xl opacity-[0.03] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #64748b 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          aria-hidden
        />

        <div className="relative flex flex-col items-center w-full max-w-2xl mx-auto">
          {/* ── No-results state (replaces graph) ── */}
          {noResults ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="py-16 flex flex-col items-center gap-5 text-center w-full"
            >
              <div className="w-16 h-16 rounded-2xl bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/40 flex items-center justify-center">
                <Search className="h-8 w-8 text-violet-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  Tidak ada dokumen ditemukan
                </p>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Tidak ada dokumen yang cocok dengan{" "}
                  <strong>&ldquo;{searchTerm}&rdquo;</strong> dalam grafik ini.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setSearchTerm("")}
                className="rounded-xl gap-2 text-sm"
              >
                <X className="h-3.5 w-3.5" />
                Reset Pencarian
              </Button>
            </motion.div>
          ) : isLoading ? (
            <div className="py-16 text-center text-slate-500">Memuat data graph...</div>
          ) : (
            <>
              {/* Filter match note */}
              {isFiltered && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full mb-6 flex items-center gap-3 px-4 py-3 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/40 text-sm text-violet-700 dark:text-violet-300"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>{filteredNodes.length}</strong> dokumen cocok dengan{" "}
                    <strong>&ldquo;{searchTerm}&rdquo;</strong>. Grafik
                    menampilkan semua node &mdash; lihat tabel di bawah untuk
                    hasil filter.
                  </span>
                </motion.div>
              )}

              {/* ════════════════════════════════════════════
                  NODE 1 — Root (Blue)
              ════════════════════════════════════════════ */}
              <NodeCard node={root} delay={0.2} wide />

              {/* Connector: Root → Response */}
              <VerticalConnector long />

              {/* ════════════════════════════════════════════
                  NODE 2 — Response (Amber)
              ════════════════════════════════════════════ */}
              <NodeCard node={response} delay={0.32} wide />

              {/* Branch connector: splits into two */}
              <BranchConnector />

              {/* ════════════════════════════════════════════
                  NODE 3 + NODE 4 — Siblings (Purple & Indigo)
              ════════════════════════════════════════════ */}
              <div className="w-full flex flex-col sm:flex-row gap-4">
                {skNode && <NodeCard node={skNode} delay={0.44} />}
                {sppdNode && <NodeCard node={sppdNode} delay={0.52} />}
              </div>

              {/* ── Relationship summary ── */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.62 }}
                className="mt-8 w-full"
              >
                <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 text-xs text-muted-foreground">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
                  <div className="space-y-1 leading-relaxed">
                    <p>
                      <strong className="text-slate-700 dark:text-slate-300">
                        Akar dokumen:
                      </strong>{" "}
                      Undangan dari Dinas Pendidikan memicu 1 surat balasan yang
                      kemudian melahirkan 2 dokumen tindak lanjut internal (SK
                      Tim &amp; SPPD).
                    </p>
                    <p className="text-slate-400 dark:text-zinc-600 text-[11px]">
                      Hanya menampilkan satu dari masing-masing tipe dokumen.
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </motion.div>

      {/* ── Quick reference table ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
        className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden"
      >
        {/* Table header */}
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Ringkasan Referensi Dokumen
          </h3>
          <span className="text-xs text-muted-foreground">
            {filteredNodes.length} dari {nodes.length} dokumen
            {isFiltered && " (terfilter)"}
          </span>
        </div>

        {/* Rows — uses filteredNodes */}
        {filteredNodes.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-muted-foreground">
            Tidak ada dokumen yang cocok dengan pencarian.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {filteredNodes.map((node, i) => {
              const c = COLOR_MAP[node.color];
              const Icon = node.icon;
              return (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.75 + i * 0.06 }}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors group"
                >
                  {/* Color dot */}
                  <div className={cn("w-2 h-2 rounded-full shrink-0", c.dot)} />

                  {/* Icon */}
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                      c.iconBg,
                      c.iconText,
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {node.title}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {node.nomor}
                    </p>
                  </div>

                  {/* Badge */}
                  <span
                    className={cn(
                      "hidden sm:inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                      c.badgeBg,
                      c.badgeText,
                    )}
                  >
                    {node.type}
                  </span>

                  {/* External link */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toast.info("Buka dokumen: " + node.nomor)}
                    className="h-7 w-7 rounded-lg shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
