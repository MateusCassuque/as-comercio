import type { LeadStatus } from "@prisma/client";
import type { BadgeProps } from "@/components/admin/ui/badge";

export const statusLabel: Record<LeadStatus, string> = {
  NOVO: "Novo",
  EM_CONTACTO: "Em contacto",
  CONVERTIDO: "Convertido",
  PERDIDO: "Perdido",
};

export const statusCor: Record<LeadStatus, string> = {
  NOVO: "bg-amber-100 text-amber-800",
  EM_CONTACTO: "bg-sky-100 text-sky-800",
  CONVERTIDO: "bg-emerald-100 text-emerald-800",
  PERDIDO: "bg-slate-200 text-slate-700",
};

export const STATUS_BADGE: Record<
  LeadStatus,
  NonNullable<BadgeProps["variant"]>
> = {
  NOVO: "accent",
  EM_CONTACTO: "default",
  CONVERTIDO: "success",
  PERDIDO: "outline",
};

export const todosStatus = Object.keys(statusLabel) as LeadStatus[];

// Link do WhatsApp (adiciona o indicativo 244 a números de 9 dígitos).
export function waLink(telefone: string, texto?: string) {
  let numero = telefone.replace(/\D/g, "");
  if (numero.length === 9) numero = `244${numero}`;

  const query = texto ? `?text=${encodeURIComponent(texto)}` : "";
  return `https://wa.me/${numero}${query}`;
}
