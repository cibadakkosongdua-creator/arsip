import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface SkeletonTableProps {
  rows?: number;
  cols?: number;
  className?: string;
}

export function SkeletonTable({ rows = 5, cols = 5, className }: SkeletonTableProps) {
  return (
    <div className={cn("space-y-0", className)}>
      {/* Header */}
      <div className="flex gap-4 px-6 py-3 bg-slate-50 dark:bg-zinc-950/50 border-b border-slate-100 dark:border-zinc-800/50">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1 rounded-md" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <motion.div
          key={rowIdx}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: rowIdx * 0.05, duration: 0.3, ease: "easeOut" }}
          className="flex gap-4 px-6 py-4 border-b border-slate-100 dark:border-zinc-800/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-zinc-900/50 transition-colors"
        >
          {Array.from({ length: cols }).map((_, colIdx) => (
            <Skeleton
              key={colIdx}
              className={cn(
                "h-4 rounded-md",
                colIdx === 0 ? "w-28" : "flex-1",
                colIdx === cols - 1 ? "w-16" : "",
              )}
            />
          ))}
        </motion.div>
      ))}
    </div>
  );
}

// Skeleton for the card grid layout (Kepegawaian, Dokumentasi)
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 p-6 space-y-4 hover:shadow-lg transition-all", className)}
    >
      <div className="flex justify-between items-start">
        <Skeleton className="h-14 w-14 rounded-2xl" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <div className="space-y-2 mt-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="space-y-2 mt-6">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </motion.div>
  );
}
