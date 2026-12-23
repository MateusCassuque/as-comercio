"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  /** Classes do contentor (layout: altura, largura...). */
  className?: string;
  /** Classes da camada que roda (fundo, sombra, arredondamento). */
  innerClassName?: string;
  /** Inclinação máxima em graus. */
  max?: number;
  /** Brilho que segue o rato. */
  glare?: boolean;
  radius?: string;
};

// Cartão com inclinação 3D e brilho que seguem o rato (só em dispositivos com rato).
export function TiltCard({
  children,
  className,
  innerClassName,
  max = 9,
  glare = true,
  radius = "rounded-3xl",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 180, damping: 16 });
  const sy = useSpring(ry, { stiffness: 180, damping: 16 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const brilho = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), transparent 60%)`;

  function mover(e: React.PointerEvent<HTMLDivElement>) {
    if (reduzir || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    gx.set(px * 100);
    gy.set(py * 100);
  }

  function sair() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <div
      ref={ref}
      className={cn("group/tilt", className)}
      style={{ perspective: 1100 }}
      onPointerMove={mover}
      onPointerLeave={sair}
    >
      <motion.div
        style={{ rotateX: sx, rotateY: sy, transformStyle: "preserve-3d" }}
        className={cn("relative h-full", radius, innerClassName)}
      >
        {children}
        {glare && !reduzir && (
          <motion.div
            aria-hidden
            style={{ background: brilho }}
            className={cn(
              "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100",
              radius,
            )}
          />
        )}
      </motion.div>
    </div>
  );
}
