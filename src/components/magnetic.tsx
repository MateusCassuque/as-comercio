"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

// Faz o elemento "puxar" ligeiramente em direção ao cursor.
export function Magnetic({
  children,
  forca = 0.28,
  className,
}: {
  children: React.ReactNode;
  forca?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });

  function mover(e: React.PointerEvent<HTMLDivElement>) {
    if (reduzir || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * forca);
    y.set((e.clientY - (r.top + r.height / 2)) * forca);
  }

  function sair() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={mover}
      onPointerLeave={sair}
      className={"inline-block " + (className ?? "")}
    >
      {children}
    </motion.div>
  );
}
