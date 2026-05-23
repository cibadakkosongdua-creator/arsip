"use client";

import { useCallback } from "react";
import confetti from "canvas-confetti";

type ConfettiVariant = "success" | "celebrate" | "minimal" | "fireworks";

export function useConfetti() {
  const fire = useCallback((variant: ConfettiVariant = "success") => {
    switch (variant) {
      case "success": {
        // Burst from center-bottom — like a save confirmation
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.85 },
          colors: ["#10b981", "#34d399", "#6ee7b7", "#059669", "#fff"],
          disableForReducedMotion: true,
        });
        break;
      }

      case "celebrate": {
        // School Ekraf double-cannon effect
        const left = () =>
          confetti({
            particleCount: 60,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.8 },
            colors: ["#10b981", "#f59e0b", "#6366f1", "#ec4899", "#fff"],
          });
        const right = () =>
          confetti({
            particleCount: 60,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.8 },
            colors: ["#10b981", "#f59e0b", "#6366f1", "#ec4899", "#fff"],
          });
        left();
        setTimeout(right, 150);
        break;
      }

      case "fireworks": {
        // Continuous fireworks burst
        const duration = 1800;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };
        const randomInRange = (min: number, max: number) =>
          Math.random() * (max - min) + min;

        const interval = setInterval(() => {
          const timeLeft = animationEnd - Date.now();
          if (timeLeft <= 0) return clearInterval(interval);
          const particleCount = 50 * (timeLeft / duration);
          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
            colors: ["#10b981", "#34d399", "#6ee7b7"],
          });
          confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
            colors: ["#f59e0b", "#fbbf24", "#fde68a"],
          });
        }, 250);
        break;
      }

      case "minimal": {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.9 },
          colors: ["#10b981", "#34d399"],
          ticks: 100,
          gravity: 1.5,
        });
        break;
      }
    }
  }, []);

  return { fire };
}
