"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Info,
  MoreHorizontal,
  Mail,
  Shield,
  ShieldCheck,
  Eye,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";
import { formatTanggalID } from "@/lib/constants";

// ─── Types ─────────────────────────────────────────────────────────────────────

type Role = "admin" | "kepala_sekolah" | "operator" | "viewer";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: Role;
  joined: string;
  active: boolean;
  initials: string;
}


// ─── Role Config ───────────────────────────────────────────────────────────────

const ROLE_CONFIG: Record<
  Role,
  {
    label: string;
    badgeClass: string;
    avatarClass: string;
    icon: React.ReactNode;
    description: string;
  }
> = {
  admin: {
    label: "Admin",
    badgeClass:
      "bg-rose-500/12 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/40",
    avatarClass: "bg-rose-500 text-white",
    icon: <Shield className="h-3 w-3" />,
    description: "Akses penuh ke seluruh sistem",
  },
  kepala_sekolah: {
    label: "Kepala Sekolah",
    badgeClass:
      "bg-purple-500/12 text-purple-700 dark:text-purple-400 border border-purple-200/60 dark:border-purple-800/40",
    avatarClass: "bg-purple-500 text-white",
    icon: <ShieldCheck className="h-3 w-3" />,
    description: "Dapat melihat & menandatangani dokumen",
  },
  operator: {
    label: "Operator",
    badgeClass:
      "bg-blue-500/12 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/40",
    avatarClass: "bg-blue-500 text-white",
    icon: <Mail className="h-3 w-3" />,
    description: "Dapat membuat & mengelola surat",
  },
  viewer: {
    label: "Viewer",
    badgeClass:
      "bg-slate-500/12 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/40",
    avatarClass: "bg-slate-400 text-white",
    icon: <Eye className="h-3 w-3" />,
    description: "Hanya dapat melihat dokumen",
  },
};

const STYLED_SELECT_CLASS =
  "flex h-9 w-full rounded-xl border border-input bg-background px-3 text-sm transition-colors outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400 dark:bg-zinc-800/50 dark:border-zinc-700 disabled:cursor-not-allowed disabled:opacity-50";

// ─── Animation ─────────────────────────────────────────────────────────────────

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay, ease: "easeOut" as const },
});

// ─── Role Badge ────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  const cfg = ROLE_CONFIG[role];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold",
        cfg.badgeClass,
      )}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

// ─── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border",
        active
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50"
          : "bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/50",
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full shrink-0",
          active ? "bg-emerald-500" : "bg-slate-400",
        )}
      />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

// ─── Invite Dialog ─────────────────────────────────────────────────────────────

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function InviteDialog({ open, onOpenChange }: InviteDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("operator");
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    if (!email.trim() || !email.includes("@")) {
      toast.error("Masukkan alamat email yang valid");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    toast.info(
      "Undangan membutuhkan koneksi Supabase Auth — fitur akan aktif setelah database terhubung.",
      { duration: 5000 },
    );
    onOpenChange(false);
    setEmail("");
    setRole("operator");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">Undang Pengguna</DialogTitle>
              <DialogDescription className="mt-0.5">
                Kirim undangan melalui email ke pengguna baru.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Email */}
          <div className="grid gap-1.5">
            <Label htmlFor="invite-email">
              Alamat Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="contoh@sdn02cibadak.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl h-10"
              disabled={loading}
            />
          </div>

          {/* Role */}
          <div className="grid gap-1.5">
            <Label htmlFor="invite-role">Role / Hak Akses</Label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className={STYLED_SELECT_CLASS}
              disabled={loading}
            >
              <option value="admin">Admin — Akses penuh</option>
              <option value="kepala_sekolah">
                Kepala Sekolah — Lihat & tandatangan
              </option>
              <option value="operator">Operator — Kelola surat</option>
              <option value="viewer">Viewer — Hanya lihat</option>
            </select>
          </div>

          {/* Role description */}
          <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-700/50">
            <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {ROLE_CONFIG[role].description}. Pengguna akan menerima email
              undangan untuk membuat akun.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Batal
          </Button>
          <Button
            className="rounded-xl gap-2 bg-violet-600 hover:bg-violet-700 text-white border-0"
            onClick={handleInvite}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Kirim Undangan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ManajemenUserPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch("/api/users");
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const handleRoleChange = (userId: string, newRole: Role) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)),
    );
    const roleCfg = ROLE_CONFIG[newRole];
    toast.success(
      `Role diperbarui ke "${roleCfg.label}" — akan tersimpan setelah koneksi Supabase`,
      { duration: 4500 },
    );
  };

  const handleToggleActive = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    );
    const user = users.find((u) => u.id === userId);
    const nextState = user?.active ? "dinonaktifkan" : "diaktifkan";
    toast.success(
      `Akun ${nextState} — perubahan akan tersimpan setelah koneksi Supabase`,
      { duration: 4000 },
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-5">
      {/* ── Page Header ── */}
      <PageHeader
        title="Manajemen User"
        description="Kelola akses dan hak pengguna sistem arsip sekolah"
        icon={<Users size={22} />}
        iconBg="bg-violet-500/10"
        iconColor="text-violet-600"
        actions={
          <Button
            size="sm"
            className="rounded-xl gap-2 h-9 bg-violet-600 hover:bg-violet-700 text-white border-0 shadow-sm shadow-violet-500/20"
            onClick={() => setInviteOpen(true)}
          >
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Undang User</span>
            <span className="sm:hidden">Undang</span>
          </Button>
        }
      />



      {/* ── Summary Stats ── */}
      <motion.div {...fadeUp(0.1)}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              {
                label: "Total User",
                value: users.length,
                color: "violet",
              },
              {
                label: "Aktif",
                value: users.filter((u) => u.active).length,
                color: "emerald",
              },
              {
                label: "Nonaktif",
                value: users.filter((u) => !u.active).length,
                color: "slate",
              },
              {
                label: "Admin",
                value: users.filter((u) => u.role === "admin").length,
                color: "rose",
              },
            ] as const
          ).map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 px-4 py-3.5"
            >
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p
                className={cn(
                  "text-2xl font-bold mt-1",
                  stat.color === "violet" &&
                    "text-violet-600 dark:text-violet-400",
                  stat.color === "emerald" &&
                    "text-emerald-600 dark:text-emerald-400",
                  stat.color === "slate" &&
                    "text-slate-500 dark:text-slate-400",
                  stat.color === "rose" && "text-rose-600 dark:text-rose-400",
                )}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── User Table ── */}
      <motion.div {...fadeUp(0.16)}>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
          {/* Table Header */}
          <div className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-50 text-sm">
                Daftar Pengguna
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {users.length} pengguna terdaftar dalam sistem
              </p>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800">
                  {["Pengguna", "Role", "Bergabung", "Status", "Aksi"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-zinc-800/60">
                {users.map((user, i) => {
                  const roleCfg = ROLE_CONFIG[user.role];
                  return (
                    <motion.tr
                      key={user.id}
                      {...fadeUp(i * 0.05)}
                      className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/30 transition-colors group"
                    >
                      {/* Avatar + Name + Email */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={cn(
                              "w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm",
                              roleCfg.avatarClass,
                            )}
                          >
                            {user.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-sm">
                              {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <RoleBadge role={user.role} />
                      </td>

                      {/* Bergabung */}
                      <td className="px-5 py-4">
                        <span className="text-sm text-muted-foreground tabular-nums">
                          {formatTanggalID(user.joined, {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <StatusBadge active={user.active} />
                      </td>

                      {/* Aksi */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          {/* Quick role change */}
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 rounded-lg text-xs gap-1.5 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-slate-400"
                                />
                              }
                            >
                              <Shield className="h-3 w-3" />
                              Edit Role
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-52 rounded-xl"
                            >
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className="text-xs text-muted-foreground">
                                  Ubah Role Pengguna
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {(
                                  Object.entries(ROLE_CONFIG) as [
                                    Role,
                                    (typeof ROLE_CONFIG)[Role],
                                  ][]
                                ).map(([roleKey, cfg]) => (
                                  <DropdownMenuItem
                                    key={roleKey}
                                    className="gap-2 rounded-lg text-sm"
                                    onClick={() =>
                                      handleRoleChange(user.id, roleKey)
                                    }
                                  >
                                    <span
                                      className={cn(
                                        "inline-flex items-center justify-center w-5 h-5 rounded-md text-white text-[10px] font-bold shrink-0",
                                        cfg.avatarClass,
                                      )}
                                    >
                                      {cfg.label[0]}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-medium text-xs">
                                        {cfg.label}
                                      </p>
                                      <p className="text-[10px] text-muted-foreground truncate">
                                        {cfg.description}
                                      </p>
                                    </div>
                                    {user.role === roleKey && (
                                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                    )}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* More actions */}
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                />
                              }
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Opsi lainnya</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-44 rounded-xl"
                            >
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  className="gap-2 rounded-lg text-sm"
                                  onClick={() => handleToggleActive(user.id)}
                                >
                                  <span
                                    className={cn(
                                      "w-1.5 h-1.5 rounded-full shrink-0",
                                      user.active
                                        ? "bg-slate-400"
                                        : "bg-emerald-500",
                                    )}
                                  />
                                  {user.active
                                    ? "Nonaktifkan Akun"
                                    : "Aktifkan Akun"}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="gap-2 rounded-lg text-sm"
                                  onClick={() =>
                                    toast.info(
                                      "Fitur reset password membutuhkan koneksi Supabase Auth",
                                      { duration: 4000 },
                                    )
                                  }
                                >
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                  Reset Password
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-zinc-800/60">
            {users.map((user, i) => {
              const roleCfg = ROLE_CONFIG[user.role];
              return (
                <motion.div
                  key={user.id}
                  {...fadeUp(i * 0.06)}
                  className="px-4 py-4 flex items-start gap-3"
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm mt-0.5",
                      roleCfg.avatarClass,
                    )}
                  >
                    {user.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm leading-tight">
                        {user.name}
                      </p>
                      <StatusBadge active={user.active} />
                    </div>
                    <p className="text-xs text-muted-foreground truncate mb-2">
                      {user.email}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <RoleBadge role={user.role} />
                      <span className="text-[10px] text-muted-foreground">
                        Bergabung{" "}
                        {formatTanggalID(user.joined, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-lg text-xs gap-1 flex-1 border-slate-200 dark:border-zinc-700"
                        onClick={() =>
                          toast.info(
                            "Pilih role via dropdown di tampilan desktop",
                          )
                        }
                      >
                        <Shield className="h-3 w-3" />
                        Edit Role
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 rounded-lg text-xs gap-1 text-slate-500"
                        onClick={() => handleToggleActive(user.id)}
                      >
                        {user.active ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* ── Role Legend ── */}
      <motion.div {...fadeUp(0.24)}>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Keterangan Role
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              Object.entries(ROLE_CONFIG) as [
                Role,
                (typeof ROLE_CONFIG)[Role],
              ][]
            ).map(([roleKey, cfg]) => (
              <div
                key={roleKey}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50"
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0",
                    cfg.avatarClass,
                  )}
                >
                  {cfg.label[0]}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {cfg.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {cfg.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Invite Dialog ── */}
      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}
