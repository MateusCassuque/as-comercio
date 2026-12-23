import { z } from "zod";

export const PROCESSO_STATUS_VALUES = [
  "ABERTO",
  "EM_CURSO",
  "AGUARDA_CLIENTE",
  "CONCLUIDO",
  "CANCELADO",
] as const;

export const PRIORITY_VALUES = ["BAIXA", "MEDIA", "ALTA", "URGENTE"] as const;

export const SERVICE_VALUES = [
  "VENDA",
  "ENCOMENDA",
  "FORNECIMENTO",
  "SERVICO",
  "OUTRO",
] as const;

const data = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
  .optional()
  .or(z.literal(""));
const texto = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const processoSchema = z
  .object({
    title: texto(160),
    description: texto(2000),
    clientId: z.string().min(1, "Selecione um cliente."),
    service: z.enum(SERVICE_VALUES),
    status: z.enum(PROCESSO_STATUS_VALUES),
    priority: z.enum(PRIORITY_VALUES),
    value: z.coerce.number().min(0, "O valor não pode ser negativo."),
    startDate: data,
    dueDate: data,
    location: texto(160),
    assigneeId: texto(40),
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.dueDate && v.dueDate < v.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["dueDate"],
        message: "O prazo não pode ser antes da abertura.",
      });
    }
  });

export type ProcessoValues = z.infer<typeof processoSchema>;
