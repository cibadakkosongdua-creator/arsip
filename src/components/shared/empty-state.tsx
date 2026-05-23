"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Lottie from "lottie-react";

// ─── Inline Lottie JSON animations (no network calls needed) ─────────────────
// These are tiny hand-crafted Lottie JSONs that render instantly.

const emptyBoxAnimation = {
  v: "5.5.7",
  fr: 30,
  ip: 0,
  op: 90,
  w: 200,
  h: 200,
  nm: "empty-box",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "box",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0], e: [5], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 45, s: [5], e: [-5] , i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 90, s: [-5], e: [0] }] },
        p: { a: 0, k: [100, 100, 0] },
        s: { a: 1, k: [{ t: 0, s: [90, 90, 100], e: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 45, s: [100, 100, 100], e: [95, 105, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 90, s: [95, 105, 100], e: [90, 90, 100] }] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          it: [
            { ty: "rc", d: 1, s: { a: 0, k: [80, 70] }, p: { a: 0, k: [0, 10] }, r: { a: 0, k: 8 } },
            { ty: "st", c: { a: 0, k: [0.2, 0.6, 0.5, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 5 }, lc: 2, lj: 2 },
            { ty: "fl", c: { a: 0, k: [0.9, 0.98, 0.96, 1] }, o: { a: 0, k: 100 } },
            { ty: "tr", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: "box body",
        },
        {
          ty: "gr",
          it: [
            { ty: "rc", d: 1, s: { a: 0, k: [88, 20] }, p: { a: 0, k: [0, -35] }, r: { a: 0, k: 5 } },
            { ty: "st", c: { a: 0, k: [0.2, 0.6, 0.5, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 5 }, lc: 2, lj: 2 },
            { ty: "fl", c: { a: 0, k: [0.8, 0.96, 0.92, 1] }, o: { a: 0, k: 100 } },
            { ty: "tr", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: "box lid",
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

const searchAnimation = {
  v: "5.5.7",
  fr: 30,
  ip: 0,
  op: 90,
  w: 200,
  h: 200,
  nm: "search",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0, ind: 1, ty: 4, nm: "magnifier", sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0], e: [-15], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 45, s: [-15], e: [15], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } }, { t: 90, s: [15], e: [0] }] },
        p: { a: 0, k: [95, 95, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          it: [
            { ty: "el", d: 1, s: { a: 0, k: [70, 70] }, p: { a: 0, k: [0, -10] } },
            { ty: "st", c: { a: 0, k: [0.2, 0.6, 0.5, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, lc: 2 },
            { ty: "fl", c: { a: 0, k: [0.9, 0.98, 0.96, 1] }, o: { a: 0, k: 100 } },
            { ty: "tr", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
          nm: "circle",
        },
      ],
      ip: 0, op: 90, st: 0,
    },
  ],
};

type EmptyType = "default" | "search" | "document" | "users";

interface EmptyStateProps {
  icon?: React.ReactNode;
  lottieType?: EmptyType;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const LOTTIE_MAP: Record<EmptyType, object> = {
  default: emptyBoxAnimation,
  search: searchAnimation,
  document: emptyBoxAnimation,
  users: emptyBoxAnimation,
};

export function EmptyState({ icon, lottieType, title, description, action, className }: EmptyStateProps) {
  const lottieData = lottieType ? LOTTIE_MAP[lottieType] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "flex flex-col items-center justify-center py-20 px-6 text-center gap-4",
        className,
      )}
    >
      {/* Lottie or Icon */}
      {lottieData ? (
        <div className="w-32 h-32 mb-2">
          <Lottie
            animationData={lottieData}
            loop
            autoplay
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      ) : icon ? (
        <motion.div
          animate={{ 
            y: [0, -6, 0],
            rotate: [0, -3, 3, 0],
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-zinc-800 dark:to-zinc-900 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-2 shadow-inner"
        >
          {icon}
        </motion.div>
      ) : null}

      {/* Text */}
      <div className="space-y-1.5">
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">{description}</p>
        )}
      </div>

      {action && (
        <motion.div 
          className="mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}
