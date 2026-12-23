import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { paginaMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Steps } from "@/components/sections";
import { TiltCard } from "@/components/tilt-card";
import { Button } from "@/components/ui/button";
import { interesseHref } from "@/components/cards";
import { servicosDet } from "@/lib/content";
import { waLink } from "@/lib/leads";
import { site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return servicosDet.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const s = servicosDet.find((x) => x.slug === slug);
  if (!s) return {};

  return paginaMeta({
    titulo: s.nome,
    descricao: `${s.tagline} ${s.txt}`,
    caminho: `/servicos/${s.slug}`,
  });
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const s = servicosDet.find((x) => x.slug === slug);
  if (!s) notFound();

  const outros = servicosDet.filter((x) => x.slug !== s.slug);

  return (
    <main>
      <PageHero eyebrow="Serviços" title={s.nome} sub={s.tagline}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href={interesseHref(s.nome)}>
              Pedir orçamento
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/servicos">Todos os serviços</Link>
          </Button>
        </div>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2">
        <Reveal>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-royal">
            <s.icon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-3xl font-bold">O que inclui</h2>
          <p className="mt-2 text-lg text-slate-600">{s.txt}</p>
          <ul className="mt-6 space-y-3">
            {s.itens.map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-1 h-5 w-5 shrink-0 text-ember-dark" />
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="grid gap-4">
          {s.beneficios.map((b, i) => (
            <Reveal key={b.t} delay={i * 0.08}>
              <TiltCard innerClassName="bg-mist ring-1 ring-slate-100">
                <div className="p-6">
                  <h3 className="font-bold">{b.t}</h3>
                  <p className="mt-1 text-sm text-slate-600">{b.d}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-mist py-20">
        <div className="mx-auto max-w-4xl px-5">
          <Reveal>
            <TiltCard
              max={5}
              radius="rounded-[2rem]"
              innerClassName="bg-navy text-white shadow-2xl"
            >
              <div className="flex flex-col items-start gap-5 p-8 md:flex-row md:items-center md:justify-between md:p-10">
                <div>
                  <h2 className="text-2xl font-bold">
                    Precisa de {s.nome.toLowerCase()}?
                  </h2>
                  <p className="mt-1 text-white/80">
                    Diga-nos o que precisa e enviamos o orçamento, sem
                    compromisso.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href={interesseHref(s.nome)}>Pedir orçamento</Link>
                  </Button>
                  {site.whatsapp && (
                    <Button asChild variant="outline">
                      <a
                        href={waLink(
                          site.whatsapp,
                          `Olá! Gostaria de um orçamento de ${s.nome}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      <Steps />

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <h2 className="mb-6 text-2xl font-bold">Outros serviços</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {outros.map((o) => (
            <Link
              key={o.slug}
              href={`/servicos/${o.slug}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 font-semibold transition hover:border-royal hover:bg-mist"
            >
              <o.icon className="h-5 w-5 text-royal" />
              {o.nome}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
