import { z } from "zod";

export const INVOICE_STATUS_VALUES = [
  "PENDENTE",
  "PAGA",
  "VENCIDA",
  "CANCELADA",
] as const;

export const invoiceSchema = z.object({
  processoId: z.string().min(1, "Selecione um processo."),
  amount: z.coerce.number().positive("Informe um valor maior que zero."),
  status: z.enum(INVOICE_STATUS_VALUES),
  issueDate: z.string().min(1, "Informe a data de emissão."),
  dueDate: z.string().min(1, "Informe a data de vencimento."),
  paymentMethod: z.string().trim().max(60).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  /** "Não falta mais nada": esta fatura fecha o processo (valor em falta = 0). */
  fechaProcesso: z.boolean().default(false),
});

export type InvoiceValues = z.infer<typeof invoiceSchema>;
