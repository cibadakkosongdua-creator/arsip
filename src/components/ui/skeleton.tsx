import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-emerald-900/5 dark:bg-emerald-500/10 border border-emerald-900/10 dark:border-emerald-500/20", className)}
      {...props}
    />
  )
}

export { Skeleton }
