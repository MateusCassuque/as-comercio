"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { SafeImage } from "@/components/safe-image";
import { img, IMG } from "@/lib/images";

type Props = {
  title: string;
  sub: string;
  img?: string;
  src?: string;
  eyebrow?: string;
  children?: React.ReactNode;
};

// Cabeçalho das páginas interiores: cena 3D leve com parallax, chão em perspetiva e a marca AS.
export function PageHero({
  title,
  sub,
  img: key,
  src,
  eyebrow,
  children,
}: Props) {
  const foto = src ?? (key ? IMG[key] : undefined);
  const reduzir = useReducedMotion();

  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const orbX = useTransform(mx, (v) => v * -50);
  const orbY = useTransform(my, (v) => v * -50);
  const planeX = useTransform(mx, (v) => v * 60);
  const planeY = useTransform(my, (v) => v * 40);
  const rotY = useTransform(mx, (v) => v * 10);
  const rotX = useTransform(my, (v) => v * -8);

  function mover(e: React.PointerEvent<HTMLElement>) {
    if (reduzir || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const palavras = title.split(" ");

  return (
    <section
      onPointerMove={mover}
      className="relative overflow-hidden bg-navy-deep py-24 text-white md:py-32"
    >
      {foto && (
        <div className="absolute inset-0 opacity-40">
          <SafeImage
            src={img(foto, 1800)}
            alt=""
            priority
            className={foto.startsWith("/") ? "object-[50%_40%]" : ""}
          />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy/50" />
      <div className="stars absolute inset-0" />
      <motion.div
        aria-hidden
        style={{ x: orbX, y: orbY }}
        className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-ember/25 blur-3xl"
      />
      <motion.div
        aria-hidden
        style={{ x: orbY, y: orbX }}
        className="absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-royal/30 blur-3xl"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 overflow-hidden">
        <div className="grid-floor absolute inset-x-[-20%] bottom-0 h-full animate-grid-move" />
      </div>

      <motion.div
        aria-hidden
        style={{ x: planeX, y: planeY }}
        className="pointer-events-none absolute right-[8%] top-[22%] hidden md:block"
      >
        <motion.div
          style={{ rotateX: rotX, rotateY: rotY }}
          className="animate-float"
        >
          <Image
            src="/logo-branco.png"
            alt=""
            width={472}
            height={292}
            className="h-32 w-auto rotate-[-8deg] opacity-20 drop-shadow-[0_20px_30px_rgba(31,176,224,.35)]"
          />
        </motion.div>
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-5">
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/20 backdrop-blur"
          >
            {eyebrow}
          </motion.p>
        )}
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
          {palavras.map((p, i) => (
            <motion.span
              key={p + i}
              initial={{ opacity: 0, y: 36, rotateX: -50 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.6, delay: 0.05 + i * 0.07 }}
              className="mr-[.25em] inline-block"
            >
              {p}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-5 max-w-xl text-lg text-white/85"
        >
          {sub}
        </motion.p>
        {children}
      </div>
    </section>
  );
}
