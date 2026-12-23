import type { Priority, ProcessoStatus, Servico } from "@prisma/client";
import type { BadgeProps } from "@/components/admin/ui/badge";

export const SERVICO_LABELS: Record<Servico, string> = {
  VENDA: "Venda",
  ENCOMENDA: "Encomenda",
  FORNECIMENTO: "Fornecimento a empresa",
  SERVICO: "Prestação de serviço",
  OUTRO: "Outro",
};

export const SERVICOS = Object.keys(SERVICO_LABELS) as Servico[];

export const PROCESSO_STATUS_LABELS: Record<ProcessoStatus, string> = {
  ABERTO: "Aberto",
  EM_CURSO: "Em curso",
  AGUARDA_CLIENTE: "A aguardar cliente",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export const PROCESSO_STATUS_BADGE: Record<
  ProcessoStatus,
  NonNullable<BadgeProps["variant"]>
> = {
  ABERTO: "outline",
  EM_CURSO: "default",
  AGUARDA_CLIENTE: "accent",
  CONCLUIDO: "success",
  CANCELADO: "destructive",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  BAIXA: "Baixa",
  MEDIA: "Média",
  ALTA: "Alta",
  URGENTE: "Urgente",
};

export const PRIORITY_BADGE: Record<
  Priority,
  NonNullable<BadgeProps["variant"]>
> = {
  BAIXA: "outline",
  MEDIA: "navy",
  ALTA: "accent",
  URGENTE: "destructive",
};

/** Título automático quando o utilizador não escreve um: "Encomenda — Lobito". */
export function tituloAutomatico(service: Servico, location?: string | null) {
  return location
    ? `${SERVICO_LABELS[service]} — ${location}`
    : SERVICO_LABELS[service];
}
