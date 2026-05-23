import React from "react";
import { cn } from "@/lib/utils";

interface HolographicTextProps {
  text: string;
  className?: string;
  as?: React.ElementType;
}

export function HolographicText({ text, className, as: Component = "span" }: HolographicTextProps) {
  return (
    <Component
      className={cn(
        "inline-block bg-gradient-to-r from-emerald-500 via-teal-300 to-emerald-500 bg-[length:200%_auto] text-transparent bg-clip-text animate-[shimmer_3s_linear_infinite]",
        className
      )}
    >
      {text}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          0% { background-position: 0% center; }
          100% { background-position: -200% center; }
        }
      `}} />
    </Component>
  );
}
