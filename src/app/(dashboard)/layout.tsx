"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Bell,
  Search,
  Mail,
  Send,
  FileText,
  LayoutDashboard,
  Users,
  Plane,
  Printer,
  Images,
  ChevronRight,
  ShieldAlert,
  FolderOpen,
  GitMerge,
  Settings,
  User,
  LogOut,
} from "lucide-react";
import { db } from "@/lib/supabase";
import { KeyboardShortcuts } from "@/components/shared/keyboard-shortcuts";
import { NotificationCenter } from "@/components/dashboard/notification-center";
import { FloatingActionButton } from "@/components/dashboard/fab";
import { KeyboardShortcutsHelp } from "@/components/shared/keyboard-shortcuts-help";
import { AiChatBot } from "@/components/dashboard/ai-chat-bot";

// Breadcrumb labels per route
const ROUTE_LABELS: Record<string, string> = {
  "/": "Dashboard",
  "/surat-masuk": "Surat Masuk",
  "/surat-keluar": "Surat Keluar",
  "/tunjuk-silang": "Tunjuk Silang",
  "/arsip-sk": "Arsip SK",
  "/arsip-vital": "Arsip Vital",
  "/klasifikasi": "Klasifikasi Berkas",
  "/kepegawaian": "Kepegawaian",
  "/sppd": "Perjalanan Dinas",
  "/generator": "Generator Surat",
  "/dokumentasi": "Dokumentasi",
  "/pengaturan": "Pengaturan",
  "/profil": "Profil Saya",
  "/laporan": "Laporan & Rekap",
  "/pengaturan/users": "Manajemen User",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
  const [openCommand, setOpenCommand] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const [suratList, setSuratList] = useState<{ id: string, nomor: string, perihal: string, type: 'masuk' | 'keluar' }[]>([]);

  useEffect(() => {
    if (openCommand && suratList.length === 0) {
      Promise.all([
        db().from('surat_masuk').select('id, nomor_surat, perihal').order('created_at', { ascending: false }).limit(50),
        db().from('surat_keluar').select('id, nomor_surat, perihal').order('created_at', { ascending: false }).limit(50)
      ]).then(([sm, sk]) => {
        const ms = (sm.data || []).map((d: any) => ({ id: d.id, nomor: d.nomor_surat, perihal: d.perihal, type: 'masuk' as const }));
        const ks = (sk.data || []).map((d: any) => ({ id: d.id, nomor: d.nomor_surat, perihal: d.perihal, type: 'keluar' as const }));
        setSuratList([...ms, ...ks]);
      });
    }
  }, [openCommand, suratList.length]);

  const [profile, setProfile] = useState<{
    full_name: string;
    avatar_url: string | null;
    role: string;
    email?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setProfile(res.data);
      })
      .catch(() => { });
  }, []);

  const displayName = profile?.full_name ?? "Admin Arsip";
  const avatarUrl = profile?.avatar_url ?? null;
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const [dynamicLabel, setDynamicLabel] = useState<string | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/kepegawaian/") && pathname !== "/kepegawaian") {
      const segment = pathname.split("/").pop();
      if (segment) {
        db()
          .from("pegawai")
          .select("nama")
          .ilike("nama", `${decodeURIComponent(segment)}%`)
          .single()
          .then(({ data }: { data: any }) => {
            if (data) setDynamicLabel(`Arsip ${data.nama}`);
          });
      }
    } else {
      setDynamicLabel(null);
    }
  }, [pathname]);

  let currentLabel = dynamicLabel || (ROUTE_LABELS[pathname] ?? "Halaman");
  if (!dynamicLabel && pathname.startsWith("/kepegawaian/") && pathname !== "/kepegawaian") {
    currentLabel = "Memuat...";
  }
  const isHome = pathname === "/";

  // Ctrl+K shortcut
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpenCommand((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // ⌘M / ⌘G shortcuts
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "m") {
          e.preventDefault();
          router.push("/surat-masuk");
        }
        if (e.key === "g") {
          e.preventDefault();
          router.push("/generator");
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [router]);

  const runCommand = React.useCallback((fn: () => void) => {
    setOpenCommand(false);
    fn();
  }, []);

  return (
    <SidebarProvider className="h-screen overflow-hidden w-full">
      <AppSidebar />

      {/* Command Palette */}
      <CommandDialog open={openCommand} onOpenChange={setOpenCommand}>
        <CommandInput placeholder="Ketik perintah, cari surat, atau navigasi..." />
        <CommandList>
          <CommandEmpty>Tidak ada hasil ditemukan.</CommandEmpty>
          <CommandGroup heading="Navigasi Cepat">
            {[
              { label: "Dashboard", href: "/", icon: LayoutDashboard },
              { label: "Surat Masuk", href: "/surat-masuk", icon: Mail },
              { label: "Surat Keluar", href: "/surat-keluar", icon: Send },
              { label: "Arsip SK", href: "/arsip-sk", icon: FileText },
              { label: "Kepegawaian", href: "/kepegawaian", icon: Users },
              { label: "Perjalanan Dinas", href: "/sppd", icon: Plane },
              { label: "Generator Surat", href: "/generator", icon: Printer },
              { label: "Dokumentasi", href: "/dokumentasi", icon: Images },
              { label: "Arsip Vital", href: "/arsip-vital", icon: ShieldAlert },
              {
                label: "Klasifikasi Berkas",
                href: "/klasifikasi",
                icon: FolderOpen,
              },
              {
                label: "Tunjuk Silang",
                href: "/tunjuk-silang",
                icon: GitMerge,
              },
              { label: "Pengaturan", href: "/pengaturan", icon: Settings },
              { label: "Profil Saya", href: "/profil", icon: User },
            ].map((item) => (
              <CommandItem
                key={item.href}
                onSelect={() => runCommand(() => router.push(item.href))}
              >
                <item.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          {suratList.length > 0 && (
            <>
              <CommandGroup heading="Database Surat (Global Search)">
                {suratList.map((s) => (
                  <CommandItem
                    key={s.type + s.id}
                    onSelect={() => runCommand(() => router.push(s.type === 'masuk' ? `/surat-masuk?q=${encodeURIComponent(s.nomor)}` : `/surat-keluar?q=${encodeURIComponent(s.nomor)}`))}
                  >
                    {s.type === 'masuk' ? <Mail className="mr-2 h-4 w-4 text-emerald-500" /> : <Send className="mr-2 h-4 w-4 text-amber-500" />}
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs">{s.nomor}</span>
                      <span className="text-muted-foreground text-xs">{s.perihal}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}
          <CommandGroup heading="Aksi Cepat">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/surat-masuk"))}
            >
              <Mail className="mr-2 h-4 w-4 text-blue-500" />
              <span>Catat Surat Masuk Baru</span>
              <CommandShortcut>Ctrl+M</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/generator"))}
            >
              <Printer className="mr-2 h-4 w-4 text-emerald-500" />
              <span>Buka Generator Surat</span>
              <CommandShortcut>Ctrl+G</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* Main Layout */}
      <SidebarInset className="bg-slate-50 dark:bg-zinc-950 flex flex-col h-screen overflow-hidden">
        {/* ─── Floating Header ─── */}
        <header className="shrink-0 z-20 px-3 pt-3">
          <div className="flex h-14 items-center gap-3 px-4 rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-slate-200/60 dark:border-zinc-800/60 shadow-sm">
            {/* Sidebar toggle */}
            <SidebarTrigger className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shrink-0" />

            {/* Divider */}
            <div className="w-px h-5 bg-slate-200 dark:bg-zinc-700 shrink-0" />

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground min-w-0 flex-1">
              {!isHome && (
                <>
                  <button
                    onClick={() => router.push("/")}
                    className="hover:text-foreground transition-colors shrink-0 hidden sm:block"
                  >
                    Dashboard
                  </button>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 hidden sm:block" />
                </>
              )}
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentLabel}
              </span>
            </div>

            {/* Search bar (triggers command palette) — Premium Design */}
            <button
              data-tour="search-navbar"
              onClick={() => setOpenCommand(true)}
              className="hidden md:flex items-center gap-2.5 h-9 px-3.5 rounded-xl bg-slate-100/80 dark:bg-zinc-800/80 hover:bg-slate-200/80 dark:hover:bg-zinc-700/80 transition-all duration-200 text-xs text-muted-foreground border border-slate-200/80 dark:border-zinc-700/60 shrink-0 group hover:border-emerald-300/50 dark:hover:border-emerald-700/30 hover:shadow-[0_0_12px_rgba(16,185,129,0.1)]"
            >
              <Search className="h-3.5 w-3.5 group-hover:text-emerald-500 transition-colors" />
              <span className="group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">Cari atau navigasi...</span>
              <kbd className="ml-1.5 pointer-events-none inline-flex h-5 select-none items-center gap-0.5 rounded-md border border-slate-300 dark:border-zinc-600 bg-white/80 dark:bg-zinc-900/80 px-1.5 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Ctrl+K
              </kbd>
            </button>

            {/* Right actions */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Theme toggle */}
              <Button
                data-tour="theme-toggle"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all hover:scale-105"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                <Sun
                  size={16}
                  className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
                />
                <Moon
                  size={16}
                  className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
                />
              </Button>

              {/* Notifications — Slide-over panel */}
              <NotificationCenter />

              {/* Divider */}
              <div className="w-px h-5 bg-slate-200 dark:bg-zinc-700 mx-0.5" />

              {/* Avatar Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger className="outline-none border-none bg-transparent p-0">
                  <Avatar
                    className="h-8 w-8 ring-2 ring-emerald-500/30 cursor-pointer hover:ring-emerald-500/60 transition-all hover:scale-105 hover:shadow-[0_0_12px_rgba(16,185,129,0.3)] outline-none"
                  >
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                    <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-1.5">
                  <div className="px-2 py-1.5 font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold leading-none">{displayName}</p>
                      <p className="text-xs leading-none text-muted-foreground mt-1">
                        {profile?.email || "Administrator"}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/profil")}>
                    <User className="mr-2 h-4 w-4 text-emerald-500" />
                    <span>Profil Saya</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/pengaturan")}>
                    <Settings className="mr-2 h-4 w-4 text-slate-500" />
                    <span>Pengaturan</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/30"
                    onClick={async () => {
                      await db().auth.signOut();
                      window.location.href = "/login";
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Keluar</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* ─── Page Content with Smooth Transitions ─── */}
        <main id="scroll-container" className="flex-1 overflow-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="p-4 md:p-6 lg:p-8"
          >
            {children}
          </motion.div>
        </main>
      </SidebarInset>
      <KeyboardShortcuts />
      <FloatingActionButton />
      <KeyboardShortcutsHelp />
      <AiChatBot />
    </SidebarProvider>
  );
}
