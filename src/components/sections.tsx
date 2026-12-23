"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { ArrowRight, Check, ExternalLink, Quote, Star } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/tilt-card";
import { LogoStack } from "@/components/logo-stack";
import { VideoEmbed } from "@/components/video-embed";
import {
  depoimentos,
  passos,
  servicosDet,
  videoDepoimentos,
} from "@/lib/content";
import { pilares } from "@/lib/data";
import { site } from "@/lib/site";
import { interesseHref } from "@/components/cards";

// Números calculados a partir do conteúdo real do site (sem valores inventados).
const stats = [
  { n: servicosDet.length, s: "", l: "Áreas de serviço" },
  { n: 2, s: "", l: "Canais diretos: WhatsApp e e-mail" },
  { n: 100, s: "%", l: "Orçamento antes de avançar" },
  { n: 1, s: "", l: "Ponto de atendimento, na Restinga" },
];

function Counter({ n, s }: { n: number; s: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const on = useInView(ref, { once: true });
  const [v, setV] = useState(0);

  useEffect(() => {
    if (!on) return;
    const c = animate(0, n, {
      duration: 1.6,
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => c.stop();
  }, [on, n]);

  return (
    <span ref={ref}>
      {v.toLocaleString("pt-PT")}
      {s}
    </span>
  );
}

export function Stats({
  tone = "light",
}: {
  tone?: "light" | "dark" | "card";
}) {
  const escuro = tone === "dark";

  const grid = (
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-10 md:grid-cols-4 md:gap-6">
      {stats.map((s, i) => (
        <Reveal key={s.l} delay={i * 0.08} className="h-full">
          <TiltCard
            max={12}
            radius="rounded-2xl"
            innerClassName={
              escuro
                ? "bg-white/5 ring-1 ring-white/15"
                : "bg-mist ring-1 ring-slate-100"
            }
          >
            <div className="p-5 text-center">
              <p
                className={
                  "font-display text-4xl font-extrabold md:text-5xl " +
                  (escuro ? "text-ember" : "text-navy")
                }
              >
                <Counter n={s.n} s={s.s} />
              </p>
              <p
                className={
                  "mt-1 text-sm " +
                  (escuro ? "text-white/80" : "text-slate-600")
                }
              >
                {s.l}
              </p>
            </div>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );

  if (tone === "card") {
    return (
      <section className="mx-auto max-w-6xl px-5">
        <div className="rounded-[2rem] bg-white shadow-2xl ring-1 ring-slate-100">
          {grid}
        </div>
      </section>
    );
  }

  return (
    <section className={escuro ? "bg-navy text-white" : "bg-white"}>
      {grid}
    </section>
  );
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm font-semibold uppercase tracking-wider text-ember-dark">
    {children}
  </p>
);

export function Testimonials() {
  const temDepoimentos = depoimentos.length > 0;

  return (
    <section className="bg-mist py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 text-center">
          <Eyebrow>Prova social</Eyebrow>
          <h2 className="mt-1 text-3xl font-bold md:text-4xl">
            Quem confia na AS
          </h2>
          <p className="mt-2 text-slate-600">
            Veja e ouça a opinião de quem já trabalhou com a AS.
          </p>
        </div>

        {videoDepoimentos && (
          <div className="mb-12">
            <VideoEmbed url={videoDepoimentos} />
          </div>
        )}

        {temDepoimentos ? (
          <div className="grid gap-6 md:grid-cols-3">
            {depoimentos.map((d, i) => (
              <Reveal key={d.nome} delay={i * 0.1} className="h-full">
                <TiltCard
                  className="h-full"
                  innerClassName="bg-white shadow-card"
                >
                  <figure className="flex h-full flex-col p-7">
                    <Quote className="h-8 w-8 text-ember" />
                    <blockquote className="mt-3 flex-1 text-slate-700">
                      {d.txt}
                    </blockquote>
                    <div className="mt-4 flex gap-0.5" aria-label="5 estrelas">
                      {[0, 1, 2, 3, 4].map((k) => (
                        <Star
                          key={k}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <figcaption className="mt-2 text-sm font-semibold">
                      {d.nome}
                      <span className="font-normal text-slate-500">
                        {" "}
                        · {d.local}
                      </span>
                    </figcaption>
                  </figure>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <TiltCard
              max={5}
              radius="rounded-[2rem]"
              className="mx-auto max-w-3xl"
              innerClassName="bg-white shadow-2xl ring-1 ring-slate-100"
            >
              <div className="flex flex-col items-center gap-5 p-10 text-center">
                <div className="flex gap-1" aria-hidden>
                  {[0, 1, 2, 3, 4].map((k) => (
                    <Star
                      key={k}
                      className="h-8 w-8 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <h3 className="text-2xl font-bold">
                  Veja as avaliações dos nossos clientes no Google
                </h3>
                <p className="max-w-lg text-slate-600">
                  A opinião de quem já foi atendido pela AS está no Google Maps.
                  E se já trabalhou connosco, deixe também a sua.
                </p>
                <Button asChild variant="solid">
                  <a href={site.maps} target="_blank" rel="noopener noreferrer">
                    Ver no Google Maps
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </TiltCard>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="mb-12 text-center">
        <Eyebrow>Simples</Eyebrow>
        <h2 className="text-3xl font-bold md:text-4xl">Como funciona</h2>
      </div>

      <div role="list" className="relative grid gap-6 md:grid-cols-4">
        <div
          aria-hidden
          className="absolute left-[12%] right-[12%] top-12 hidden border-t-2 border-dashed border-ember/40 md:block"
        />
        {passos.map((p, i) => (
          <Reveal key={p.t} delay={i * 0.1} className="h-full">
            <TiltCard
              className="h-full"
              innerClassName="border border-slate-200 bg-white hover:shadow-xl"
            >
              <div role="listitem" className="relative h-full p-7">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy font-display text-xl font-bold text-ember"
                  style={{
                    boxShadow:
                      "0 6px 0 0 #011a3d, 0 14px 24px -6px rgba(2,50,114,.5)",
                  }}
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 font-bold">{p.t}</h3>
                <p className="mt-1 text-sm text-slate-600">{p.d}</p>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function OrcamentoTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-navy p-8 text-white md:p-12">
        <div className="stars absolute inset-0" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ember/25 blur-3xl" />
        <div className="relative">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-ember">
                Orçamentos e encomendas
              </p>
              <h2 className="mt-1 text-3xl font-bold md:text-4xl">
                Precisa de um orçamento?
              </h2>
              <p className="mt-2 max-w-xl text-white/85">
                Diga-nos o que precisa. Respondemos com o valor e o prazo, sem
                compromisso.
              </p>
            </div>
            <Button asChild>
              <Link href="/contactos">
                Pedir orçamento
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {servicosDet.map((sv) => (
              <TiltCard
                key={sv.slug}
                radius="rounded-2xl"
                innerClassName="bg-white/10 ring-1 ring-white/15 backdrop-blur"
              >
                <Link
                  href={interesseHref(sv.nome)}
                  className="block rounded-2xl p-5 transition hover:bg-white/10"
                >
                  <sv.icon className="h-6 w-6 text-ember" />
                  <p className="mt-3 font-bold">{sv.nome}</p>
                  <p className="mt-3 text-sm font-semibold text-ember">
                    Pedir orçamento →
                  </p>
                </Link>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyUs() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
      <Reveal>
        <LogoStack />
      </Reveal>
      <Reveal delay={0.1}>
        <Eyebrow>Porquê a AS</Eyebrow>
        <h2 className="mt-1 text-3xl font-bold md:text-4xl">
          Tudo fica mais simples quando tem quem cuide de cada detalhe
        </h2>
        <ul className="mt-8 space-y-5">
          {pilares.map((p) => (
            <li key={p.nome} className="flex gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-royal">
                <p.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-bold">{p.nome}</h3>
                <p className="text-sm text-slate-600">{p.txt}</p>
              </div>
            </li>
          ))}
        </ul>
        <Button asChild variant="solid" className="mt-8">
          <Link href="/sobre">
            Conheça a AS
            <Check className="h-4 w-4" />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}
