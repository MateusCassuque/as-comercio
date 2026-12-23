import { servicosDet } from "@/lib/content";

export const grupos = [
  { label: "Serviços", itens: servicosDet.map((s) => s.nome) },
  { label: "Outro", itens: ["Outro assunto"] },
];
