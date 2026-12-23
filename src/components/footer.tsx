import Image from "next/image";
import Link from "next/link";
import {
  ArrowUp,
  Facebook,
  Instagram,
  Linkedin,
  LockKeyhole,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { servicos } from "@/lib/data";
import { site } from "@/lib/site";
import { CartaoEmpresa } from "@/components/cartao-empresa";

const icons: Record<string, typeof Facebook> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
};

const links = [
  ["Início", "/"],
  ["Sobre Nós", "/sobre"],
  ["Perguntas Frequentes", "/faq"],
  ["Contactos", "/contactos"],
];

export function Footer() {
  const redes = Object.entries(site.redes).filter(([, v]) => v);
  const wa = site.whatsapp.replace(/\D/g, "");

  return (
    <footer className="relative overflow-hidden bg-navy-deep text-white">
      <div className="stars pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-royal/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-24 h-80 w-80 rounded-full bg-ember/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-5 pt-20">
        <CartaoEmpresa />
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image
            src="/logo-branco.png"
            alt={site.name}
            width={472}
            height={292}
            className="h-20 w-auto"
          />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            {site.nomeLegal}. Comércio geral, fornecimento a empresas,
            orçamentos, encomendas e prestação de serviços no Lobito.
          </p>
          {redes.length > 0 && (
            <div className="mt-5 flex gap-3">
              {redes.map(([k, v]) => {
                const Icon = icons[k];
                return (
                  <a
                    key={k}
                    href={v}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={k}
                    className="rounded-full bg-white/10 p-2.5 transition hover:-translate-y-0.5 hover:bg-ember hover:text-navy-deep"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <nav aria-label="Navegação">
          <h3 className="mb-4 font-semibold">Navegação</h3>
          <ul className="space-y-2 text-sm text-white/70">
            {links.map(([n, h]) => (
              <li key={h}>
                <Link href={h} className="transition hover:text-ember">
                  {n}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Serviços">
          <h3 className="mb-4 font-semibold">Serviços</h3>
          <ul className="space-y-2 text-sm text-white/70">
            {servicos.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/servicos/${s.slug}`}
                  className="transition hover:text-ember"
                >
                  {s.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic">
          <h3 className="mb-4 font-semibold">Visite-nos</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
              <span>
                {site.morada}
                <br />
                <a
                  href={site.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ember hover:underline"
                >
                  Ver no Google Maps
                </a>
              </span>
            </li>
            {site.telefone && (
              <li className="flex gap-2">
                <Phone className="h-4 w-4 text-ember" />
                <a href={`tel:${site.telefone.replace(/\s/g, "")}`}>
                  {site.telefone}
                </a>
              </li>
            )}
            {wa && (
              <li className="flex gap-2">
                <MessageCircle className="h-4 w-4 text-ember" />
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </li>
            )}
            {site.email && (
              <li className="flex gap-2">
                <Mail className="h-4 w-4 text-ember" />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
            )}
          </ul>
        </address>
      </div>

      <div
        aria-hidden
        className="pointer-events-none relative select-none text-center font-display text-[12vw] font-extrabold leading-none tracking-tighter text-white/[0.04]"
      >
        AS COMÉRCIO GERAL
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {site.nomeLegal}. Todos os direitos
            reservados.
          </p>
          <div className="flex gap-5">
            <a
              href="#top"
              className="inline-flex items-center gap-1 hover:text-ember"
            >
              Voltar ao topo
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
            <a
              href="/admin"
              className="inline-flex items-center gap-1 hover:text-ember"
            >
              Área Administrativa
              <LockKeyhole className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
