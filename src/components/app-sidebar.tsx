"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUISound } from "@/hooks/use-ui-sound";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Mail,
  Send,
  GitMerge,
  FileText,
  ShieldAlert,
  FolderOpen,
  Users,
  Plane,
  Printer,
  Images,
  Settings,
  ChevronRight,
  BarChart3,
  Truck,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { db } from "@/lib/supabase";

// Icon mapping
const ICON_MAP = {
  LayoutDashboard,
  Mail,
  Send,
  GitMerge,
  FileText,
  ShieldAlert,
  FolderOpen,
  Users,
  Plane,
  Printer,
  Images,
  BarChart3,
  Truck,
} as const;

const NAV_GROUPS = [
  {
    label: "Persuratan",
    items: [
      { title: "Surat Masuk", href: "/surat-masuk", icon: "Mail", badge: null },
      {
        title: "Surat Keluar",
        href: "/surat-keluar",
        icon: "Send",
        badge: null,
      },
      {
        title: "Tunjuk Silang",
        href: "/tunjuk-silang",
        icon: "GitMerge",
        badge: null,
      },
      {
        title: "Buku Ekspedisi",
        href: "/ekspedisi",
        icon: "Truck",
        badge: null,
      },
    ],
  },
  {
    label: "Arsip",
    items: [
      { title: "Arsip SK", href: "/arsip-sk", icon: "FileText", badge: null },
      {
        title: "Arsip Vital",
        href: "/arsip-vital",
        icon: "ShieldAlert",
        badge: null,
      },
      {
        title: "Klasifikasi",
        href: "/klasifikasi",
        icon: "FolderOpen",
        badge: null,
      },
    ],
  },
  {
    label: "SDM",
    items: [
      {
        title: "Kepegawaian",
        href: "/kepegawaian",
        icon: "Users",
        badge: null,
      },
      { title: "Perjalanan Dinas", href: "/sppd", icon: "Plane", badge: null },
    ],
  },
  {
    label: "Analitik",
    items: [
      {
        title: "Laporan & Rekap",
        href: "/laporan",
        icon: "BarChart3",
        badge: null,
      },
    ],
  },
  {
    label: "Alat Bantu",
    items: [
      {
        title: "Generator Surat",
        href: "/generator",
        icon: "Printer",
        badge: null,
      },
      {
        title: "Dokumentasi",
        href: "/dokumentasi",
        icon: "Images",
        badge: null,
      },
    ],
  },
] as const;

export function AppSidebar() {
  const pathname = usePathname();
  const { play } = useUISound();

  const [profile, setProfile] = useState<{
    full_name: string;
    avatar_url: string | null;
    role: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setProfile(res.data);
      })
      .catch(() => { });
  }, []);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const activeGroup = NAV_GROUPS.find(g => g.items.some(item => item.href === pathname));
    const defaultOpen = activeGroup ? activeGroup.label : NAV_GROUPS[0].label;
    return NAV_GROUPS.reduce((acc, g) => ({ ...acc, [g.label]: g.label === defaultOpen }), {});
  });

  useEffect(() => {
    const activeGroup = NAV_GROUPS.find(g => g.items.some(item => item.href === pathname));
    if (activeGroup) {
      setOpenGroups(prev => {
        // If already open, don't do anything to avoid unnecessary re-renders
        if (prev[activeGroup.label]) return prev;
        
        const newState = Object.keys(prev).reduce((acc, key) => ({ ...acc, [key]: false }), {} as Record<string, boolean>);
        newState[activeGroup.label] = true;
        return newState;
      });
    }
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => {
      const isCurrentlyOpen = prev[label];
      const newState = Object.keys(prev).reduce((acc, key) => ({ ...acc, [key]: false }), {} as Record<string, boolean>);
      newState[label] = !isCurrentlyOpen;
      return newState;
    });
  };

  const [unreadSuratMasuk, setUnreadSuratMasuk] = useState<number | null>(null);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { count, error } = await db()
          .from("surat_masuk")
          .select("id", { count: "exact", head: true })
          .eq("status", "Baru");
        
        if (!error && count && count > 0) {
          setUnreadSuratMasuk(count);
        } else {
          setUnreadSuratMasuk(null);
        }
      } catch (error) {
        console.error("Error fetching unread count:", error);
      }
    };
    
    fetchUnread();
  }, [pathname]); // Refresh count when navigating

  const displayName = profile?.full_name ?? "Admin Arsip";
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const roleLabel =
    profile?.role === "admin"
      ? "Administrator"
      : profile?.role === "kepala_sekolah"
        ? "Kepala Sekolah"
        : "Operator";

  return (
    <Sidebar
      variant="inset"
      className="border-r border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950"
    >
      {/* ─── Brand Header ─── */}
      <SidebarHeader className="px-4 pt-6 pb-5 border-b border-slate-100 dark:border-zinc-800/60 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-zinc-900/20">
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110">
            {/* Subtle glow behind logo */}
            <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-75" />
            <div className="relative transition-all">
              <img src="/logo.png" alt="Logo" className="w-9 h-9 object-contain drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all" />
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-[17px] tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              SDN 02 <span className="text-emerald-500 bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-teal-400">CIBADAK</span>
            </span>
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mt-1 opacity-80 group-hover:opacity-100 transition-opacity">
              Sistem Arsip
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* ─── Dashboard Link ─── */}
      <div className="px-3 pt-3">
        <Link href="/" className="w-full" onClick={() => play("click")}>
          <SidebarMenuButton
            isActive={pathname === "/"}
            className={cn(
              "w-full h-10 px-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-all relative group",
              pathname === "/"
                ? "text-emerald-700 dark:text-emerald-400 font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-zinc-800/50",
            )}
          >
            {pathname === "/" && (
              <motion.div
                layoutId="sidebar-active-pill"
                className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-xl border border-emerald-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] z-0"
                initial={false}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <div className={cn("relative z-10 w-7 h-7 rounded-md flex items-center justify-center shrink-0 border transition-all",
               pathname === "/" 
                ? "bg-white/50 dark:bg-zinc-800/50 backdrop-blur-sm border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "bg-slate-100/50 dark:bg-zinc-800/20 border-slate-200/50 dark:border-zinc-800/50 text-slate-500 group-hover:bg-slate-200/50 dark:group-hover:bg-zinc-700/50"
            )}>
              <LayoutDashboard size={14} />
            </div>
            <span className="relative z-10 truncate flex-1">Dashboard</span>
          </SidebarMenuButton>
        </Link>
      </div>

      {/* ─── Navigation Groups ─── */}
      <SidebarContent className="px-3 py-2 overflow-y-auto scrollbar-thin">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <div 
               onClick={() => toggleGroup(group.label)} 
               className="flex items-center justify-between px-3 mb-1 cursor-pointer group/label hover:bg-slate-100/50 dark:hover:bg-zinc-800/50 py-1.5 rounded-lg transition-colors"
            >
              <SidebarGroupLabel className="px-0 h-auto py-0 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500 group-hover/label:text-slate-700 dark:group-hover/label:text-slate-300 transition-colors">
                {group.label}
              </SidebarGroupLabel>
              <ChevronRight className={cn("w-3.5 h-3.5 text-slate-400 transition-transform duration-200", openGroups[group.label] ? "rotate-90" : "")} />
            </div>
            
            <AnimatePresence initial={false}>
              {openGroups[group.label] && (
                <motion.div
                   initial={{ height: 0, opacity: 0 }}
                   animate={{ height: "auto", opacity: 1 }}
                   exit={{ height: 0, opacity: 0 }}
                   transition={{ duration: 0.2, ease: "easeInOut" }}
                   className="overflow-hidden"
                >
                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-1 mt-1">
                      {group.items.map((item) => {
                        const isActive = pathname === item.href;
                        const IconComponent = ICON_MAP[item.icon as keyof typeof ICON_MAP];
                        return (
                          <SidebarMenuItem key={item.href}>
                            <Link href={item.href} className="w-full block" onClick={() => play("click")}>
                              <SidebarMenuButton
                                isActive={isActive}
                                className={cn(
                                  "w-full h-10 px-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-all relative group",
                                  isActive
                                    ? "text-emerald-700 dark:text-emerald-400 font-bold"
                                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-zinc-800/50",
                                )}
                              >
                                {isActive && (
                                  <motion.div
                                    layoutId="sidebar-active-pill"
                                    className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-xl border border-emerald-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] z-0"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                  />
                                )}
                                <div className={cn("relative z-10 w-7 h-7 rounded-md flex items-center justify-center shrink-0 border transition-all",
                                   isActive 
                                    ? "bg-white/50 dark:bg-zinc-800/50 backdrop-blur-sm border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-sm"
                                    : "bg-slate-100/50 dark:bg-zinc-800/20 border-slate-200/50 dark:border-zinc-800/50 text-slate-500 group-hover:bg-slate-200/50 dark:group-hover:bg-zinc-700/50"
                                )}>
                                  {IconComponent && <IconComponent size={14} />}
                                </div>
                                <span className="relative z-10 truncate flex-1">{item.title}</span>
                                {(item.href === "/surat-masuk" ? unreadSuratMasuk : item.badge) && (
                                  <span className="relative z-10 ml-auto inline-flex items-center justify-center min-w-4.5 h-4.5 px-1 rounded-full text-[10px] font-bold bg-red-500 text-white animate-pulse">
                                    {item.href === "/surat-masuk" ? unreadSuratMasuk : item.badge}
                                  </span>
                                )}
                              </SidebarMenuButton>
                            </Link>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </motion.div>
              )}
            </AnimatePresence>
          </SidebarGroup>
        ))}
      </SidebarContent>


    </Sidebar>
  );
}
