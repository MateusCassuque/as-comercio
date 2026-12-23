import { Star } from "lucide-react";

const palavras = [
  "Comércio Geral",
  "Prestação de Serviços",
  "Fornecimento a Empresas",
  "Orçamentos",
  "Encomendas",
  "Restinga, Lobito",
];

// Faixa contínua com as áreas de atividade (animação CSS).
export function Marquee() {
  const itens = [...palavras, ...palavras, ...palavras, ...palavras];

  return (
    <div
      aria-hidden
      className="overflow-hidden border-y border-white/10 bg-navy py-4 text-white"
    >
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
        {itens.map((p, i) => (
          <span
            key={p + i}
            className="flex items-center gap-10 font-display text-xl font-bold uppercase tracking-wider text-white/80"
          >
            {p}
            <Star className="h-4 w-4 fill-ember text-ember" />
          </span>
        ))}
      </div>
    </div>
  );
}
