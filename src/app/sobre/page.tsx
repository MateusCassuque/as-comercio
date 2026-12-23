import Link from "next/link";
import { ArrowRight, Eye, MapPin, Target } from "lucide-react";
import { paginaMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { LogoStack } from "@/components/logo-stack";
import { Reveal } from "@/components/reveal";
import { Stats, Steps } from "@/components/sections";
import { TiltCard } from "@/components/tilt-card";
import { Button } from "@/components/ui/button";
import {
  compromissos,
  missao,
  servicosDet,
  valores,
  visao,
} from "@/lib/content";
import { morada } from "@/lib/data";

const descricao =
  "Conheça a AS Comércio Geral e Prestação de Serviços: a nossa missão, visão, valores e o compromisso com quem nos procura na Restinga, Lobito.";

export const metadata = paginaMeta({
  titulo: "Sobre Nós",
  descricao,
  caminho: "/sobre",
});

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm font-semibold uppercase tracking-wider text-ember-dark">
    {children}
  </p>
);

export default function Sobre() {
  return (
    <main>
      <PageHero
        eyebrow="Sobre Nós"
        title="Comércio e serviços com a confiança de quem está perto"
        sub="Uma empresa de comércio geral e prestação de serviços na Restinga, no Lobito."
      />

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2">
        <Reveal>
          <Eyebrow>Quem somos</Eyebrow>
          <h2 className="mt-1 text-3xl font-bold md:text-4xl">
            Um fornecedor próximo e de confiança
          </h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-slate-700">
            <p>
              A AS Comércio Geral e Prestação de Serviços é uma empresa sediada
              na Restinga, no Lobito, que fornece produtos e presta serviços a
              particulares e a empresas.
            </p>
            <p>
              Acreditamos que comprar ou contratar não devia ser complicado. Por
              isso, apresentamos o valor e o prazo antes de avançar, e
              acompanhamos cada pedido do primeiro contacto até à fatura.
            </p>
            <p>
              Atendemos na Rua Vieira Machado, n.º 52, e também por WhatsApp e
              e-mail, com atendimento próximo e profissional.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="solid">
              <Link href="/contactos">Pedir orçamento</Link>
            </Button>
            <Button asChild variant="navy">
              <Link href="/servicos">
                Ver serviços
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
        <LogoStack />
      </section>

      <Stats tone="dark" />

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-20 md:grid-cols-2">
        {[
          { i: Target, t: "Missão", d: missao },
          { i: Eye, t: "Visão", d: visao },
        ].map((x, k) => (
          <Reveal key={x.t} delay={k * 0.1} className="h-full">
            <TiltCard
              className="h-full"
              innerClassName="bg-mist ring-1 ring-slate-100"
              radius="rounded-3xl"
            >
              <div className="h-full p-10">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-royal shadow-card">
                  <x.i className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-2xl font-bold">{x.t}</h3>
                <p className="mt-3 text-lg text-slate-700">{x.d}</p>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </section>

      <section className="bg-mist py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10 text-center">
            <Eyebrow>Em que acreditamos</Eyebrow>
            <h2 className="text-3xl font-bold md:text-4xl">
              Os nossos valores
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {valores.map((v, i) => (
              <Reveal key={v.nome} delay={i * 0.06} className="h-full">
                <TiltCard
                  className="h-full"
                  innerClassName="bg-white shadow-card hover:shadow-xl"
                >
                  <div className="h-full p-6">
                    <v.icon className="h-9 w-9 text-royal" />
                    <h3 className="mt-3 font-bold">{v.nome}</h3>
                    <p className="mt-1 text-sm text-slate-600">{v.txt}</p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2">
        <Reveal>
          <Eyebrow>O nosso compromisso</Eyebrow>
          <h2 className="mt-1 text-3xl font-bold md:text-4xl">
            O que pode esperar de nós
          </h2>
          <ul className="mt-6 space-y-3">
            {compromissos.map((c) => (
              <li
                key={c}
                className="flex gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-ember" />
                {c}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <Eyebrow>O que fazemos</Eyebrow>
          <h2 className="mt-1 text-3xl font-bold md:text-4xl">
            Comércio e serviços num só lugar
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {servicosDet.map((s) => (
              <Link
                key={s.slug}
                href={`/servicos/${s.slug}`}
                className="flex items-center gap-3 rounded-2xl bg-mist p-4 font-semibold transition hover:bg-ember/15"
              >
                <s.icon className="h-5 w-5 text-royal" />
                {s.nome}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <Steps />

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-mist p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">
              Visite-nos no Lobito
            </h2>
            <p className="mt-2 flex items-start gap-2 text-slate-600">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-ember" />
              {morada}
            </p>
          </div>
          <Button asChild>
            <Link href="/contactos">Como chegar e contactos</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
