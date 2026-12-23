"use client";

import { motion, useScroll, useSpring } from "framer-motion";

// Barra de progresso do scroll, no topo da página.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-ember via-ember-light to-royal"
    />
  );
}
