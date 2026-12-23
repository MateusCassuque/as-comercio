import type { MetadataRoute } from "next";
import { servicosDet } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const caminhos = [
    "",
    "/servicos",
    ...servicosDet.map((s) => `/servicos/${s.slug}`),
    "/sobre",
    "/faq",
    "/contactos",
  ];

  return caminhos.map((p) => ({
    url: site.url + p,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
