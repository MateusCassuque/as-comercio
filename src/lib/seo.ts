import type { Metadata } from "next";
import { site } from "@/lib/site";

const OG_IMAGE = "/og.jpg?v=1";

type Entrada = {
  titulo: string;
  descricao: string;
  caminho: string;
};

// Metadados completos (incluindo OpenGraph/Twitter) para cada página.
// Necessário porque o `openGraph` de uma página substitui o do layout.
export function paginaMeta({ titulo, descricao, caminho }: Entrada): Metadata {
  const completo = `${titulo} | ${site.name}`;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: "website",
      locale: "pt_AO",
      siteName: site.name,
      title: completo,
      description: descricao,
      url: caminho,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: completo,
      description: descricao,
      images: [OG_IMAGE],
    },
  };
}

export { OG_IMAGE };
