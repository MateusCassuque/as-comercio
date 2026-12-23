import Link from "next/link";
import { paginaMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { FaqList } from "@/components/faq-list";
import { Button } from "@/components/ui/button";
import { faqs } from "@/lib/content";

export const metadata = paginaMeta({
  titulo: "Perguntas Frequentes",
  descricao:
    "Respostas sobre orçamentos, pedidos, serviços, pagamentos e faturas da AS Comércio Geral e Prestação de Serviços.",
  caminho: "/faq",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Page() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHero
        eyebrow="Ajuda"
        title="Perguntas Frequentes"
        sub="Respostas rápidas às dúvidas mais comuns."
      />

      <section className="mx-auto max-w-3xl px-5 py-16">
        <FaqList />

        <div className="mt-14 rounded-3xl bg-navy p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Ainda tem dúvidas?</h2>
          <p className="mt-2 text-white/80">
            Fale connosco e responderemos a tudo.
          </p>
          <Button asChild className="mt-5">
            <Link href="/contactos">Falar connosco</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
