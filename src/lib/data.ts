import { Headset, Handshake, MapPinned, ShieldCheck } from "lucide-react";
import { servicosDet } from "@/lib/content";
import { site } from "@/lib/site";

export const nav = [
  ["Início", "/"],
  ["Sobre Nós", "/sobre"],
  ["Serviços", "/servicos"],
  ["Perguntas Frequentes", "/faq"],
  ["Contactos", "/contactos"],
] as const;

export const servicos = servicosDet;

// Cidade-sede (Lobito) e cidades angolanas usadas apenas como contexto visual no globo 3D.
export const LOBITO = { lat: site.geo.lat, lng: site.geo.lng };

export type Cidade = { nome: string; lat: number; lng: number };

export const cidades: Cidade[] = [
  { nome: "Luanda", lat: -8.84, lng: 13.23 },
  { nome: "Benguela", lat: -12.58, lng: 13.41 },
  { nome: "Huambo", lat: -12.78, lng: 15.74 },
  { nome: "Lubango", lat: -14.92, lng: 13.49 },
  { nome: "Namibe", lat: -15.2, lng: 12.15 },
];

export const pilares = [
  {
    icon: Headset,
    nome: "Atendimento personalizado",
    txt: "Falamos consigo, sem pressas e sem linguagem complicada.",
  },
  {
    icon: Handshake,
    nome: "Orçamento claro",
    txt: "Sabe o valor antes de confirmar. Sem surpresas.",
  },
  {
    icon: MapPinned,
    nome: "Comércio e serviços num só lugar",
    txt: "Um único contacto para produtos e para serviços.",
  },
  {
    icon: ShieldCheck,
    nome: "Proximidade e confiança",
    txt: "Estamos na Restinga, no Lobito, e respondemos por WhatsApp.",
  },
];

export { site } from "@/lib/site";
export const morada = site.moradaCurta;
