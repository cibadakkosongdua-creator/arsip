"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Camera, Save, Loader2, Eye, EyeOff, Shield,
  User, Mail, BadgeCheck, Lock, CheckCircle2,
  AlertCircle, Sparkles, LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SEKOLAH } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";

// ─── Tipe data profil ──────────────────────────────────────────────────────────

interface ProfileData {
  id:         string;
  full_name:  string;
  nip:        string;
  role:       string;
  avatar_url: string | null;
  email:      string;
}

const ROLE_LABELS: Record<string, { label: string; class: string }> = {
  admin:          { label: "Administrator",   class: "bg-red-500/15 text-red-700 border-red-200 dark:text-red-400 dark:border-red-800/40" },
  kepala_sekolah: { label: "Kepala Sekolah",  class: "bg-purple-500/15 text-purple-700 border-purple-200 dark:text-purple-400 dark:border-purple-800/40" },
  operator:       { label: "Operator",         class: "bg-blue-500/15 text-blue-700 border-blue-200 dark:text-blue-400 dark:border-blue-800/40" },
  viewer:         { label: "Viewer",           class: "bg-slate-500/15 text-slate-600 border-slate-200 dark:text-slate-400 dark:border-slate-700/50" },
};

// Password strength checker
function getPasswordStrength(pwd: string) {
  if (!pwd) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pwd.length >= 8)   score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { label: "Sangat Lemah", color: "bg-red-500"    },
    { label: "Lemah",        color: "bg-orange-500"  },
    { label: "Cukup",        color: "bg-amber-500"   },
    { label: "Kuat",         color: "bg-emerald-500" },
    { label: "Sangat Kuat",  color: "bg-emerald-600" },
  ];
  return { score, ...map[score] };
}

// Initials dari nama
function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

// ─── Avatar Uploader ───────────────────────────────────────────────────────────

interface AvatarUploaderProps {
  currentUrl:  string | null;
  name:        string;
  onUpload:    (file: File) => Promise<void>;
  isUploading: boolean;
}

function AvatarUploader({ currentUrl, name, onUpload, isUploading }: AvatarUploaderProps) {
  const fileRef     = useRef<HTMLInputElement>(null);
  const [preview,   setPreview]   = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    if (!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)) {
      toast.error("Format harus PNG, JPG, WebP, atau GIF"); return;
    }
    if (file.size > 5 * 1024 * 1024) { toast.error("Ukuran maksimum 5MB"); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    await onUpload(file);
  }, [onUpload]);

  const displayUrl = preview ?? currentUrl;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Avatar ring */}
      <motion.div
        whileHover={{ scale: 1.03 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative cursor-pointer group"
        onClick={() => !isUploading && fileRef.current?.click()}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
      >
        {/* Outer ring */}
        <div className={cn(
          "p-1 rounded-full transition-all duration-300",
          isDragging ? "ring-4 ring-emerald-500 ring-offset-2" : "ring-2 ring-white dark:ring-zinc-800",
        )}>
          {/* Avatar circle */}
          <div className="relative w-28 h-28 rounded-full overflow-hidden shadow-xl">
            {displayUrl ? (
              <img src={displayUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-3xl tracking-tight select-none">
                {getInitials(name) || "?"}
              </div>
            )}

            {/* Hover / drag overlay */}
            <AnimatePresence>
              {(isDragging || true) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-1"
                >
                  {isUploading ? (
                    <Loader2 className="h-7 w-7 text-white animate-spin" />
                  ) : (
                    <>
                      <Camera className="h-7 w-7 text-white drop-shadow" />
                      <span className="text-white text-[10px] font-semibold">Ganti Foto</span>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Floating badge */}
        <motion.div
          whileHover={{ scale: 1.15 }}
          className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 flex items-center justify-center shadow-lg shadow-emerald-500/40"
        >
          <Camera className="h-3.5 w-3.5 text-white" />
        </motion.div>
      </motion.div>

      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

      <p className="text-[11px] text-muted-foreground text-center">
        PNG, JPG, WebP · Maks 5MB
        <br />Klik atau seret foto ke sini
      </p>
    </div>
  );
}

// ─── Tab component ─────────────────────────────────────────────────────────────

type Tab = "akun" | "keamanan";

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProfilPage() {
  const [profile,      setProfile]      = useState<ProfileData>({ id: "", full_name: "Admin Arsip", nip: "", role: "operator", avatar_url: null, email: "admin@sdn02cibadak.sch.id" });
  const [isLoading,    setIsLoading]    = useState(true);
  const [isUploading,  setIsUploading]  = useState(false);
  const [isSaving,     setIsSaving]     = useState(false);
  const [activeTab,    setActiveTab]    = useState<Tab>("akun");

  // Akun form
  const [fullName,     setFullName]     = useState("");
  const [nip,          setNip]          = useState("");

  // Password form
  const [pwdCurrent,   setPwdCurrent]   = useState("");
  const [pwdNew,       setPwdNew]       = useState("");
  const [pwdConfirm,   setPwdConfirm]   = useState("");
  const [showPwd,      setShowPwd]      = useState({ current: false, new: false, confirm: false });
  const [isSavingPwd,  setIsSavingPwd]  = useState(false);

  const pwdStrength = getPasswordStrength(pwdNew);
  const roleConfig  = ROLE_LABELS[profile.role] ?? ROLE_LABELS.operator;

  // Fetch profil saat mount
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
          setFullName(res.data.full_name ?? "");
          setNip(res.data.nip ?? "");
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Upload avatar
  const handleAvatarUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    const toastId = toast.loading("Mengupload foto profil...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res    = await fetch("/api/profile/avatar", { method: "POST", body: fd });
      const result = await res.json();
      toast.dismiss(toastId);
      if (result.success) {
        if (result.url) setProfile((p) => ({ ...p, avatar_url: result.url }));
        toast.success(result.message ?? "Foto profil diperbarui!");
        if (result.demo) toast.info("Sambungkan Supabase untuk menyimpan foto secara permanen", { duration: 6000 });
      } else {
        toast.error(result.error ?? "Upload gagal");
      }
    } catch {
      toast.dismiss(toastId);
      toast.error("Tidak bisa terhubung ke server");
    } finally {
      setIsUploading(false);
    }
  }, []);

  // Simpan info akun
  const handleSaveProfile = async () => {
    if (!fullName.trim()) { toast.error("Nama lengkap wajib diisi"); return; }
    setIsSaving(true);
    try {
      const res    = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ full_name: fullName.trim(), nip: nip.trim() }) });
      const result = await res.json();
      if (result.success) {
        setProfile((p) => ({ ...p, full_name: fullName.trim(), nip: nip.trim() }));
        toast.success(result.message ?? "Profil disimpan!");
        if (result.demo) toast.info("Mode demo aktif — hubungkan Supabase untuk penyimpanan permanen");
      } else {
        toast.error(result.error ?? "Gagal menyimpan");
      }
    } catch {
      toast.error("Tidak bisa terhubung ke server");
    } finally {
      setIsSaving(false);
    }
  };

  // Ganti password
  const handleChangePassword = async () => {
    if (!pwdCurrent)              { toast.error("Password saat ini wajib diisi"); return; }
    if (pwdNew.length < 8)        { toast.error("Password baru minimal 8 karakter"); return; }
    if (pwdNew !== pwdConfirm)    { toast.error("Konfirmasi password tidak cocok"); return; }
    setIsSavingPwd(true);
    await new Promise((r) => setTimeout(r, 1200)); // simulasi API
    toast.success("Password berhasil diubah!");
    setPwdCurrent(""); setPwdNew(""); setPwdConfirm("");
    setIsSavingPwd(false);
  };

  const isDirty = fullName !== profile.full_name || nip !== (profile.nip ?? "");

  const handleLogout = async () => {
    try {
      const toastId = toast.loading("Keluar dari sesi...");
      const supabase = getSupabase();
      await supabase.auth.signOut();
      toast.dismiss(toastId);
      toast.success("Berhasil keluar");
      window.location.href = "/login";
    } catch (e) {
      toast.error("Gagal keluar dari sesi");
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-2xl mx-auto pb-16">

      {/* ── BANNER + AVATAR CARD ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative mb-6"
      >
        {/* Gradient banner */}
        <div className="h-36 rounded-3xl overflow-hidden relative bg-gradient-to-br from-emerald-500 via-emerald-600 to-zinc-900">
          {/* Dot grid */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:18px_18px]" />
          {/* Glow blobs */}
          <div className="absolute -top-8 -right-8 w-48 h-48 bg-emerald-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-zinc-900/40 rounded-full blur-3xl" />
          {/* Sparkle icon */}
          <Sparkles className="absolute top-4 right-4 h-5 w-5 text-white/30" />
        </div>

        {/* Profile card — sits below banner, overlapping */}
        <div className="mx-4 -mt-16 relative z-10">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              {/* Avatar */}
              <AvatarUploader
                currentUrl={profile.avatar_url}
                name={profile.full_name}
                onUpload={handleAvatarUpload}
                isUploading={isUploading}
              />

              {/* Name + meta */}
              <div className="flex-1 text-center sm:text-left min-w-0">
                {isLoading ? (
                  <div className="space-y-2 mt-2">
                    <div className="h-7 w-40 rounded-xl bg-slate-100 dark:bg-zinc-800 animate-pulse mx-auto sm:mx-0" />
                    <div className="h-4 w-28 rounded-lg bg-slate-100 dark:bg-zinc-800 animate-pulse mx-auto sm:mx-0" />
                    <div className="h-4 w-52 rounded-lg bg-slate-100 dark:bg-zinc-800 animate-pulse mx-auto sm:mx-0" />
                  </div>
                ) : (
                  <div className="mt-2">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                      {profile.full_name}
                    </h1>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap justify-center sm:justify-start">
                      <Badge className={cn("text-xs font-semibold border px-2.5 py-0.5", roleConfig.class)}>
                        {roleConfig.label}
                      </Badge>
                      <span className="text-slate-400 dark:text-zinc-500 text-xs">·</span>
                      <span className="text-sm text-muted-foreground">{SEKOLAH.nama}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 justify-center sm:justify-start">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-xs text-muted-foreground">{profile.email}</span>
                    </div>
                    {profile.nip && (
                      <div className="flex items-center gap-1.5 mt-1 justify-center sm:justify-start">
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-xs text-muted-foreground font-mono">NIP: {profile.nip}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── TABS ─────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35 }}
      >
        {/* Tab buttons */}
        <div className="flex gap-1 bg-slate-100 dark:bg-zinc-800/60 rounded-2xl p-1 mb-5">
          {([
            { key: "akun",     label: "Informasi Akun", icon: User    },
            { key: "keamanan", label: "Keamanan",       icon: Shield  },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                activeTab === tab.key
                  ? "bg-white dark:bg-zinc-900 text-slate-900 dark:text-slate-50 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              {tab.key === "akun" && isDirty && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {/* ── TAB: INFORMASI AKUN ────────────────────────────────────── */}
          {activeTab === "akun" && (
            <motion.div
              key="akun"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Informasi Akun</p>
                  <p className="text-xs text-muted-foreground">Data pribadi yang ditampilkan di sistem</p>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Nama Lengkap */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama lengkap sesuai dokumen resmi"
                      maxLength={100}
                      className="pl-10 h-11 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 focus-visible:ring-blue-500 text-sm"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 tabular-nums">
                      {fullName.length}/100
                    </span>
                  </div>
                </div>

                {/* NIP */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    NIP <span className="text-slate-400 font-normal normal-case tracking-normal">(opsional)</span>
                  </Label>
                  <div className="relative">
                    <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      value={nip}
                      onChange={(e) => setNip(e.target.value.replace(/[^0-9\s]/g, ""))}
                      placeholder="Contoh: 19700101 199512 1 001"
                      className="pl-10 h-11 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 focus-visible:ring-blue-500 font-mono text-sm"
                    />
                  </div>
                </div>

                {/* Role + Email (readonly) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Role</Label>
                    <div className="flex items-center gap-2 h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                      <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <Badge className={cn("text-xs font-semibold border", roleConfig.class)}>
                        {roleConfig.label}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground ml-auto">Read-only</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email</Label>
                    <div className="flex items-center gap-2 h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 overflow-hidden">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="text-sm text-slate-600 dark:text-slate-400 truncate">{profile.email}</span>
                    </div>
                  </div>
                </div>

                {/* Save button */}
                <div className="flex items-center gap-3 pt-2">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isSaving || !isDirty}
                    className={cn(
                      "h-10 rounded-xl gap-2 font-semibold transition-all",
                      isDirty
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                        : "bg-slate-100 dark:bg-zinc-800 text-slate-400 cursor-not-allowed",
                    )}
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                  </Button>
                  {isDirty && (
                    <motion.p
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1"
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      Ada perubahan yang belum disimpan
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── TAB: KEAMANAN ──────────────────────────────────────────── */}
          {activeTab === "keamanan" && (
            <motion.div
              key="keamanan"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Change password card */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Ubah Password</p>
                    <p className="text-xs text-muted-foreground">Gunakan password yang kuat dan unik</p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Current password */}
                  {[
                    { key: "current" as const, label: "Password Saat Ini",       val: pwdCurrent, set: setPwdCurrent },
                    { key: "new"     as const, label: "Password Baru",            val: pwdNew,     set: setPwdNew     },
                    { key: "confirm" as const, label: "Konfirmasi Password Baru", val: pwdConfirm, set: setPwdConfirm },
                  ].map(({ key, label, val, set }) => (
                    <div key={key} className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</Label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          type={showPwd[key] ? "text" : "password"}
                          value={val}
                          onChange={(e) => set(e.target.value)}
                          placeholder="••••••••••••"
                          className="pl-10 pr-11 h-11 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 focus-visible:ring-amber-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((prev) => ({ ...prev, [key]: !prev[key] }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        >
                          {showPwd[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      {/* Password strength bar (hanya untuk password baru) */}
                      {key === "new" && pwdNew && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-1.5"
                        >
                          <div className="flex gap-1">
                            {[0, 1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className={cn(
                                  "h-1.5 flex-1 rounded-full transition-all duration-300",
                                  i < pwdStrength.score ? pwdStrength.color : "bg-slate-200 dark:bg-zinc-700",
                                )}
                              />
                            ))}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            Kekuatan: <span className={cn("font-semibold", pwdStrength.score >= 3 ? "text-emerald-600" : "text-amber-600")}>{pwdStrength.label}</span>
                            <span className="ml-2 text-slate-400">· min. 8 karakter, huruf besar, angka, simbol</span>
                          </p>
                        </motion.div>
                      )}

                      {/* Confirm match indicator */}
                      {key === "confirm" && pwdConfirm && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={cn("flex items-center gap-1.5 text-[11px]", pwdNew === pwdConfirm ? "text-emerald-600" : "text-red-500")}
                        >
                          {pwdNew === pwdConfirm
                            ? <><CheckCircle2 className="h-3.5 w-3.5" /> Password cocok</>
                            : <><AlertCircle className="h-3.5 w-3.5" /> Password tidak cocok</>
                          }
                        </motion.div>
                      )}
                    </div>
                  ))}

                  <Button
                    onClick={handleChangePassword}
                    disabled={isSavingPwd || !pwdCurrent || !pwdNew || !pwdConfirm}
                    className="h-10 rounded-xl gap-2 font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  >
                    {isSavingPwd ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    {isSavingPwd ? "Memproses..." : "Ubah Password"}
                  </Button>
                </div>
              </div>

              {/* Danger zone */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-red-200 dark:border-red-900/40 overflow-hidden">
                <div className="px-6 py-4 border-b border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/10 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <LogOut className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">Zona Bahaya</p>
                    <p className="text-xs text-red-500/80 dark:text-red-500/60">Tindakan ini tidak dapat dibatalkan</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Keluar dari Semua Perangkat</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Batalkan semua sesi aktif, termasuk perangkat ini</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLogout}
                      className="shrink-0 rounded-xl text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/20 gap-2 h-9"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar Semua
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
