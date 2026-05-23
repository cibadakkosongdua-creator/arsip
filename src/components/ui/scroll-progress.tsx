"use client";

import { useEffect } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

export function ScrollProgress() {
  const scrollY = useMotionValue(0);
  const scaleX = useSpring(scrollY, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    // Attempt to find the specific scroll container in our dashboard layout
    const container = document.getElementById("scroll-container");
    const target = container || window;
    const isWindow = target === window;

    const handleScroll = () => {
      let progress = 0;
      if (isWindow) {
        const doc = document.documentElement;
        const scrollHeight = doc.scrollHeight - doc.clientHeight;
        progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
      } else {
        const el = target as HTMLElement;
        const scrollHeight = el.scrollHeight - el.clientHeight;
        progress = scrollHeight > 0 ? el.scrollTop / scrollHeight : 0;
      }
      scrollY.set(progress);
    };

    target.addEventListener("scroll", handleScroll);

    // Initial check in case it's already scrolled
    handleScroll();

    return () => {
      target.removeEventListener("scroll", handleScroll);
    };
  }, [scrollY]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600 origin-left z-[100]"
      style={{ scaleX }}
    />
  );
}
