import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-slate-200/50 dark:border-zinc-800/50 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm px-3.5 py-2 text-[14px] font-medium transition-all duration-300 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus-visible:border-emerald-500/50 focus-visible:ring-[3px] focus-visible:ring-emerald-500/20 focus-visible:shadow-[0_0_15px_rgba(16,185,129,0.15)] focus-visible:bg-white dark:focus-visible:bg-zinc-900 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-50 aria-invalid:border-red-500 aria-invalid:ring-3 aria-invalid:ring-red-500/20 md:text-sm hover:border-emerald-500/30",
        className
      )}
      {...props}
    />
  )
}

export { Input }
