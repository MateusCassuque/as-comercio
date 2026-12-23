"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqCategorias, faqs } from "@/lib/content";
import { cn } from "@/lib/utils";

export function FaqList() {
  const [cat, setCat] = useState<(typeof faqCategorias)[number]>("Todas");
  const lista = cat === "Todas" ? faqs : faqs.filter((f) => f.cat === cat);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist">
        {faqCategorias.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-semibold transition-all",
              cat === c
                ? "bg-navy text-white shadow-lg"
                : "bg-mist text-royal hover:bg-ember/15",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <Accordion key={cat} type="single" collapsible className="space-y-4">
        {lista.map((f, i) => (
          <AccordionItem key={f.q} value={"f" + i}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
