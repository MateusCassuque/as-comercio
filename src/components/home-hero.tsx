"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Search,
  Store,
  Star,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Magnetic } from "@/components/magnetic";
import { grupos } from "@/lib/opcoes";

// O globo (three.js) só é carregado no navegador.
const Globe = dynamic(() => import("@/components/globe").then((m) => m.Globe), {
  ssr: false,
});

const chips = [
  { icon: Store, txt: "Comércio geral", pos: "left-0 top-[14%]", f: 14 },
  {
    icon: Wrench,
    txt: "Prestação de serviços",
    pos: "right-0 top-[30%]",
    f: 22,
  },
  {
    icon: Building2,
    txt: "Fornecimento a empresas",
    pos: "left-[2%] bottom-[16%]",
    f: 18,
  },
  {
    icon: ClipboardList,
    txt: "Orçamentos e encomendas",
    pos: "right-[0%] bottom-[8%]",
    f: 26,
  },
];

type ChipData = (typeof chips)[number];

function Chip({
  c,
  i,
  mx,
  my,
}: {
  c: ChipData;
  i: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) {
  const x = useTransform(mx, (v) => v * c.f * 2);
  const y = useTransform(my, (v) => v * c.f * 2);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1 + i * 0.15 }}
      style={{ x, y }}
      className={"absolute hidden sm:block " + c.pos}
    >
      <div
        className="flex animate-float items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5 text-sm font-semibold shadow-xl ring-1 ring-white/25 backdrop-blur-md"
        style={
          {
            animationDelay: `${i * 0.7}s`,
            "--r": `${i % 2 ? 2 : -2}deg`,
          } as React.CSSProperties
        }
      >
        <c.icon className="h-4 w-4 text-ember" />
        {c.txt}
      </div>
    </motion.div>
  );
}

const palavras = ["Comércio", "e", "serviços"];

export function HomeHero() {
  const router = useRouter();
  const reduzir = useReducedMotion();
  const [interesse, setInteresse] = useState("");

  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });

  function mover(e: React.PointerEvent<HTMLElement>) {
    if (reduzir || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const orbX = useTransform(mx, (v) => v * -40);
  const orbY = useTransform(my, (v) => v * -40);

  function pedir(e: React.FormEvent) {
    e.preventDefault();
    router.push(
      interesse
        ? `/contactos?interesse=${encodeURIComponent(interesse)}`
        : "/contactos",
    );
  }

  return (
    <section
      onPointerMove={mover}
      className="relative overflow-hidden bg-navy-deep text-white"
    >
      {/* Fundo: estrelas, brilhos e chão em perspetiva */}
      <div className="stars absolute inset-0" />
      <motion.div
        aria-hidden
        style={{ x: orbX, y: orbY }}
        className="absolute -left-40 top-0 h-[34rem] w-[34rem] rounded-full bg-royal/30 blur-3xl"
      />
      <motion.div
        aria-hidden
        style={{ x: orbY, y: orbX }}
        className="absolute -right-32 bottom-0 h-[30rem] w-[30rem] rounded-full bg-ember/25 blur-3xl"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 overflow-hidden">
        <div className="grid-floor absolute inset-x-[-20%] bottom-0 h-full animate-grid-move" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 pb-36 pt-14 md:pt-20 lg:min-h-[44rem] lg:grid-cols-[1.02fr_.98fr] lg:pb-44">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20 backdrop-blur"
          >
            <Star className="h-4 w-4 fill-ember text-ember" />
            Restinga, Lobito · Comércio geral e serviços
          </motion.p>

          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] md:text-7xl">
            <span className="block">
              {palavras.map((p, i) => (
                <motion.span
                  key={p + i}
                  initial={{ opacity: 0, y: 40, rotateX: -60 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 + i * 0.1 }}
                  className="mr-[.25em] inline-block"
                >
                  {p}
                </motion.span>
              ))}
            </span>
            <motion.span
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="text-gradient block pb-2"
            >
              com a confiança do Lobito.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-white/80"
          >
            Comércio geral, fornecimento a empresas, orçamentos, encomendas e
            prestação de serviços. Diga-nos o que precisa e a AS acompanha o seu
            pedido até ao fim.
          </motion.p>

          <motion.form
            onSubmit={pedir}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95 }}
            className="mt-8 flex max-w-xl flex-col gap-3 rounded-3xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur-md sm:flex-row"
          >
            <Select
              aria-label="O que procura?"
              value={interesse}
              onChange={(e) => setInteresse(e.target.value)}
              className="border-transparent sm:flex-1"
            >
              <option value="">O que procura?</option>
              {grupos.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.itens.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
            <Button type="submit" variant="solid" className="py-3.5">
              <Search className="h-4 w-4" />
              Pedir orçamento
            </Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="mt-6 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <Button asChild variant="ghost">
                <Link href="/servicos">
                  Ver serviços
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Magnetic>
            <Link
              href="/sobre"
              className="text-sm font-semibold text-white/80 underline-offset-4 hover:text-ember hover:underline"
            >
              Conheça a AS
            </Link>
          </motion.div>
        </div>

        {/* Globo 3D + cartões flutuantes */}
        <div className="relative mx-auto w-full max-w-[34rem]">
          <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-royal/40 via-navy-soft/30 to-ember/20 blur-2xl" />
          <Globe className="relative" />
          {chips.map((c, i) => (
            <Chip key={c.txt} c={c} i={i} mx={mx} my={my} />
          ))}
          <p className="mt-2 text-center text-xs text-white/50">
            Arraste o globo para o rodar
          </p>
        </div>
      </div>
    </section>
  );
}
