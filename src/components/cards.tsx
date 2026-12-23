import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { servicos } from "@/lib/data";
import { Reveal } from "@/components/reveal";
import { TiltCard } from "@/components/tilt-card";

export const interesseHref = (v: string) =>
  `/contactos?interesse=${encodeURIComponent(v)}`;

export function Servicos() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {servicos.map((s, i) => (
        <Reveal key={s.slug} delay={(i % 4) * 0.07} className="h-full">
          <TiltCard
            className="h-full"
            innerClassName="shadow-card hover:shadow-2xl"
          >
            <Link
              href={`/servicos/${s.slug}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-6"
            >
              <span className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-ember/10 transition-transform duration-500 group-hover:scale-150" />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-royal shadow-inner transition-all duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-ember group-hover:text-navy-deep">
                <s.icon className="h-7 w-7" />
              </span>
              <h3 className="relative mt-5 text-lg font-bold">{s.nome}</h3>
              <p className="relative mt-1 flex-1 text-sm text-slate-600">
                {s.txt}
              </p>
              <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">
                Saber mais
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );
}
