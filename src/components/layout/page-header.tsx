"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;           // optional colored icon
  iconBg?: string;                  // Tailwind bg class e.g. "bg-blue-500/10"
  iconColor?: string;               // Tailwind text class e.g. "text-blue-600"
  actions?: React.ReactNode;        // right side buttons
  className?: string;
}

export function PageHeader({
  title,
  description,
  icon,
  iconBg,
  iconColor,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
        className,
      )}
    >
      {/* Left: icon + title + description */}
      <div className="flex items-center gap-4 min-w-0">
        {icon && (
          <div
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
              "shadow-sm ring-1 ring-black/5 dark:ring-white/5",
              "transition-transform hover:scale-105",
              iconBg ?? "bg-emerald-500/10",
              iconColor ?? "text-emerald-600",
            )}
          >
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl md:text-[1.75rem] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight truncate">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1 leading-relaxed">{description}</p>
          )}
        </div>
      </div>

      {/* Right: action buttons */}
      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </motion.div>
  );
}
