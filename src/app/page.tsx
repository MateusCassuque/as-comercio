import { HomeHero } from "@/components/home-hero";
import { Servicos } from "@/components/cards";
import { Marquee } from "@/components/marquee";
import {
  Stats,
  Testimonials,
  Steps,
  OrcamentoTeaser,
  WhyUs,
} from "@/components/sections";

export default function Home() {
  return (
    <main>
      <HomeHero />

      <div className="relative z-10 -mt-24">
        <Stats tone="card" />
      </div>

      <Marquee />

      <section className="bg-mist py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-wider text-ember-dark">
              O que fazemos
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
              Os nossos serviços
            </h2>
            <p className="mt-2 text-slate-600">
              Comércio e serviços para particulares e empresas.
            </p>
          </div>
          <Servicos />
        </div>
      </section>

      <WhyUs />
      <OrcamentoTeaser />
      <Steps />
      <Testimonials />
    </main>
  );
}
