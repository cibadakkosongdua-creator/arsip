import { cn } from "@/lib/utils";
import { STATUS_CONFIG, VITAL_LEVEL_CONFIG, KONDISI_CONFIG } from "@/lib/constants";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
  if (!config) {
    return (
      <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-slate-100 text-slate-600", className)}>
        {status}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border", config.class, className)}>
      {config.label}
    </span>
  );
}

interface VitalLevelBadgeProps {
  level: string;
  className?: string;
}

export function VitalLevelBadge({ level, className }: VitalLevelBadgeProps) {
  const config = VITAL_LEVEL_CONFIG[level as keyof typeof VITAL_LEVEL_CONFIG];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border", config?.class ?? "bg-slate-100 text-slate-600", className)}>
      {level}
    </span>
  );
}

interface KondisiBadgeProps {
  kondisi: string;
  className?: string;
}

export function KondisiBadge({ kondisi, className }: KondisiBadgeProps) {
  const config = KONDISI_CONFIG[kondisi as keyof typeof KONDISI_CONFIG];
  return (
    <span className={cn("text-xs font-bold", config?.class ?? "text-slate-500", className)}>
      {kondisi}
    </span>
  );
}
