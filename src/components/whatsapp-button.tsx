import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/leads";
import { site } from "@/lib/site";

// Botão flutuante de WhatsApp (só aparece se site.whatsapp estiver preenchido).
export function WhatsAppButton() {
  if (!site.whatsapp) return null;

  const href = waLink(
    site.whatsapp,
    "Olá! Gostaria de pedir um orçamento à AS.",
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar connosco no WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3"
    >
      <span className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-lg group-hover:block">
        Fale connosco
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform group-hover:scale-110">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
        <MessageCircle className="relative h-7 w-7" />
      </span>
    </a>
  );
}
