import { Compass, MapPin, MessageCircle, Phone, Mail } from "lucide-react";
import { paginaMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { TiltCard } from "@/components/tilt-card";
import { Button } from "@/components/ui/button";
import { waLink } from "@/lib/leads";
import { site } from "@/lib/site";

export const metadata = paginaMeta({
  titulo: "Contactos",
  descricao:
    "Peça um orçamento ou visite a AS na Rua Vieira Machado, n.º 52, Restinga, Lobito. Contacte-nos por WhatsApp, e-mail ou formulário.",
  caminho: "/contactos",
});

const direcoes = `https://www.google.com/maps/dir/?api=1&destination=${site.geo.lat},${site.geo.lng}`;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ interesse?: string }>;
}) {
  const { interesse } = await searchParams;

  return (
    <main>
      <PageHero
        eyebrow="Contactos"
        title="Vamos falar sobre o que precisa"
        sub="Deixe o nome e o telefone. Nós respondemos."
      />

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-2">
        <Reveal>
          <ContactForm defaultInteresse={interesse} />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-5">
            <TiltCard
              max={4}
              innerClassName="bg-mist ring-1 ring-slate-100"
              radius="rounded-3xl"
            >
              <div className="space-y-4 p-6">
                <p className="flex items-start gap-3 font-semibold">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-ember-dark shadow-card">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span>
                    {site.morada}
                    <span className="mt-1 block text-sm font-normal text-slate-500">
                      Lobito, Angola
                    </span>
                  </span>
                </p>

                <div className="flex flex-wrap gap-3">
                  {site.telefone && (
                    <Button asChild variant="navy">
                      <a href={`tel:${site.telefone.replace(/\s/g, "")}`}>
                        <Phone className="h-4 w-4" />
                        {site.telefone}
                      </a>
                    </Button>
                  )}
                  {site.whatsapp && (
                    <Button asChild variant="cyan">
                      <a
                        href={waLink(site.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </a>
                    </Button>
                  )}
                  {site.email && (
                    <Button asChild variant="navy">
                      <a href={`mailto:${site.email}`}>
                        <Mail className="h-4 w-4" />
                        {site.email}
                      </a>
                    </Button>
                  )}
                  <Button asChild variant="solid">
                    <a
                      href={direcoes}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Compass className="h-4 w-4" />
                      Como chegar
                    </a>
                  </Button>
                </div>
              </div>
            </TiltCard>

            <TiltCard
              max={3}
              glare={false}
              radius="rounded-3xl"
              innerClassName="overflow-hidden bg-white shadow-card ring-1 ring-slate-100"
            >
              <iframe
                title="Localização da AS Comércio Geral e Prestação de Serviços, na Restinga, Lobito"
                src={site.mapsEmbed}
                className="block h-96 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </TiltCard>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
