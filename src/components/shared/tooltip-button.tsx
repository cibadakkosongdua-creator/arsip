"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TooltipButtonProps {
  tooltip: string;
  children: React.ReactNode;
  onClick?: () => void;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  className?: string;
  disabled?: boolean;
  side?: "top" | "bottom" | "left" | "right";
}

export function TooltipButton({
  tooltip,
  children,
  onClick,
  variant = "ghost",
  size = "icon",
  className,
  disabled,
  side = "bottom",
}: TooltipButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={
        <Button
          variant={variant}
          size={size}
          onClick={onClick}
          disabled={disabled}
          className={cn(className)}
        >
          {children}
        </Button>
      } />
      <TooltipContent side={side} className="text-xs font-medium">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}
