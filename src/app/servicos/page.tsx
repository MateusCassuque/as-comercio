import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { paginaMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Steps } from "@/components/sections";
import { TiltCard } from "@/components/tilt-card";
import { servicosDet } from "@/lib/content";

const descricao =
  "Comércio geral, prestação de serviços, fornecimento a empresas, orçamentos e encomendas, na Restinga, Lobito.";

export const metadata = paginaMeta({
  titulo: "Serviços",
  descricao,
  caminho: "/servicos",
});

export default function Page() {
  return (
    <main>
      <PageHero
        eyebrow="Serviços"
        title="Comércio e serviços num só lugar"
        sub="Escolha um serviço para ver os detalhes e pedir orçamento."
      />

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {servicosDet.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 2) * 0.08} className="h-full">
              <TiltCard
                className="h-full"
                innerClassName="shadow-card hover:shadow-2xl"
              >
                <Link
                  href={`/servicos/${s.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-8"
                >
                  <span className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-ember/10 transition-transform duration-500 group-hover:scale-150" />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-royal transition-all group-hover:rotate-[-8deg] group-hover:bg-ember group-hover:text-navy-deep">
                    <s.icon className="h-7 w-7" />
                  </span>
                  <h2 className="relative mt-5 text-xl font-bold">{s.nome}</h2>
                  <p className="relative mt-1 text-slate-600">{s.txt}</p>
                  <ul className="relative mt-4 flex-1 space-y-2 text-sm">
                    {s.itens.slice(0, 3).map((t) => (
                      <li key={t} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <span className="relative mt-5 inline-flex items-center gap-1 font-semibold text-royal">
                    Ver detalhes
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      <Steps />
    </main>
  );
}
